-- Coins ---------------------------------------------------------------
CREATE TABLE public.coin_awards (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  reason text NOT NULL CHECK (reason IN ('signup', 'debate', 'story')),
  topic_slug text NOT NULL DEFAULT '',
  amount integer NOT NULL CHECK (amount > 0),
  created_at timestamptz NOT NULL DEFAULT now(),
  -- One bonus per child, reason and topic.
  UNIQUE (user_id, reason, topic_slug)
);

GRANT SELECT ON public.coin_awards TO authenticated;
GRANT ALL ON public.coin_awards TO service_role;

ALTER TABLE public.coin_awards ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Kids see their own coins"
  ON public.coin_awards FOR SELECT TO authenticated
  USING (user_id = (SELECT auth.uid()));

CREATE FUNCTION public.award_signup_coins()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.coin_awards (user_id, reason, amount)
  VALUES (NEW.id, 'signup', 25)
  ON CONFLICT DO NOTHING;
  RETURN NEW;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.award_signup_coins() FROM public, anon, authenticated;

CREATE TRIGGER profiles_award_signup_coins
  AFTER INSERT ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.award_signup_coins();

CREATE FUNCTION public.award_debate_coins()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Only recordings longer than one minute earn coins, once per topic.
  IF NEW.duration_seconds > 60 THEN
    INSERT INTO public.coin_awards (user_id, reason, topic_slug, amount)
    VALUES (NEW.user_id, 'debate', NEW.debate_slug, 5)
    ON CONFLICT DO NOTHING;
  END IF;
  RETURN NEW;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.award_debate_coins() FROM public, anon, authenticated;

CREATE TRIGGER debate_entries_award_coins
  AFTER INSERT ON public.debate_entries
  FOR EACH ROW EXECUTE FUNCTION public.award_debate_coins();

-- Members who joined before coins existed.
INSERT INTO public.coin_awards (user_id, reason, amount)
SELECT id, 'signup', 25 FROM public.profiles
ON CONFLICT DO NOTHING;

INSERT INTO public.coin_awards (user_id, reason, topic_slug, amount)
SELECT DISTINCT user_id, 'debate', debate_slug, 5
FROM public.debate_entries
WHERE duration_seconds > 60
ON CONFLICT DO NOTHING;

-- Stories -------------------------------------------------------------
CREATE TABLE public.story_entries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  story_slug text NOT NULL CHECK (char_length(story_slug) BETWEEN 1 AND 120),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  audio_path text NOT NULL UNIQUE,
  duration_seconds integer NOT NULL CHECK (duration_seconds BETWEEN 1 AND 300),
  speaker_name text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX story_entries_slug_created_idx ON public.story_entries (story_slug, created_at DESC);
CREATE INDEX story_entries_user_id_idx ON public.story_entries (user_id);

GRANT SELECT, INSERT ON public.story_entries TO authenticated;
GRANT ALL ON public.story_entries TO service_role;

ALTER TABLE public.story_entries ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Signed-in kids hear every story"
  ON public.story_entries FOR SELECT TO authenticated
  USING (true);

CREATE POLICY "Kids post their own stories"
  ON public.story_entries FOR INSERT TO authenticated
  WITH CHECK ((SELECT auth.uid()) = user_id);

CREATE FUNCTION public.prepare_story_entry()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  _name text;
BEGIN
  IF auth.uid() IS NULL OR NEW.user_id <> auth.uid() THEN
    RAISE EXCEPTION 'NOT_SIGNED_IN';
  END IF;

  SELECT full_name INTO _name FROM public.profiles WHERE id = NEW.user_id;
  IF _name IS NULL THEN
    RAISE EXCEPTION 'PROFILE_INCOMPLETE';
  END IF;

  IF NEW.audio_path NOT LIKE NEW.user_id::text || '/%' THEN
    RAISE EXCEPTION 'BAD_AUDIO_PATH';
  END IF;

  NEW.speaker_name := split_part(btrim(_name), ' ', 1);
  NEW.created_at := clock_timestamp();
  RETURN NEW;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.prepare_story_entry() FROM public, anon, authenticated;

CREATE TRIGGER story_entries_prepare
  BEFORE INSERT ON public.story_entries
  FOR EACH ROW EXECUTE FUNCTION public.prepare_story_entry();

CREATE FUNCTION public.award_story_coins()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.coin_awards (user_id, reason, topic_slug, amount)
  VALUES (NEW.user_id, 'story', NEW.story_slug, 15)
  ON CONFLICT DO NOTHING;
  RETURN NEW;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.award_story_coins() FROM public, anon, authenticated;

CREATE TRIGGER story_entries_award_coins
  AFTER INSERT ON public.story_entries
  FOR EACH ROW EXECUTE FUNCTION public.award_story_coins();

-- Likes ---------------------------------------------------------------
CREATE TABLE public.story_likes (
  story_id uuid NOT NULL REFERENCES public.story_entries(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (story_id, user_id)
);

CREATE INDEX story_likes_user_id_idx ON public.story_likes (user_id);

GRANT SELECT, INSERT, DELETE ON public.story_likes TO authenticated;
GRANT ALL ON public.story_likes TO service_role;

ALTER TABLE public.story_likes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Signed-in kids see story likes"
  ON public.story_likes FOR SELECT TO authenticated
  USING (true);

CREATE POLICY "Kids add their own like"
  ON public.story_likes FOR INSERT TO authenticated
  WITH CHECK ((SELECT auth.uid()) = user_id);

CREATE POLICY "Kids remove their own like"
  ON public.story_likes FOR DELETE TO authenticated
  USING ((SELECT auth.uid()) = user_id);

-- Comments ------------------------------------------------------------
CREATE TABLE public.story_comments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  story_id uuid NOT NULL REFERENCES public.story_entries(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  body text NOT NULL CHECK (char_length(btrim(body)) BETWEEN 1 AND 300),
  commenter_name text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX story_comments_story_created_idx ON public.story_comments (story_id, created_at);
CREATE INDEX story_comments_user_id_idx ON public.story_comments (user_id);

GRANT SELECT, INSERT ON public.story_comments TO authenticated;
GRANT ALL ON public.story_comments TO service_role;

ALTER TABLE public.story_comments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Signed-in kids read story comments"
  ON public.story_comments FOR SELECT TO authenticated
  USING (true);

CREATE POLICY "Kids write their own comments"
  ON public.story_comments FOR INSERT TO authenticated
  WITH CHECK ((SELECT auth.uid()) = user_id);

CREATE FUNCTION public.prepare_story_comment()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  _name text;
BEGIN
  IF auth.uid() IS NULL OR NEW.user_id <> auth.uid() THEN
    RAISE EXCEPTION 'NOT_SIGNED_IN';
  END IF;

  SELECT full_name INTO _name FROM public.profiles WHERE id = NEW.user_id;
  IF _name IS NULL THEN
    RAISE EXCEPTION 'PROFILE_INCOMPLETE';
  END IF;

  NEW.body := btrim(NEW.body);
  NEW.commenter_name := split_part(btrim(_name), ' ', 1);
  NEW.created_at := clock_timestamp();
  RETURN NEW;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.prepare_story_comment() FROM public, anon, authenticated;

CREATE TRIGGER story_comments_prepare
  BEFORE INSERT ON public.story_comments
  FOR EACH ROW EXECUTE FUNCTION public.prepare_story_comment();

-- Story recordings ----------------------------------------------------
CREATE POLICY "Kids upload story audio to their own folder"
  ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'story-audio' AND (storage.foldername(name))[1] = (SELECT auth.uid())::text);

CREATE POLICY "Signed-in kids play posted stories"
  ON storage.objects FOR SELECT TO authenticated
  USING (
    bucket_id = 'story-audio'
    AND (
      (storage.foldername(name))[1] = (SELECT auth.uid())::text
      OR EXISTS (SELECT 1 FROM public.story_entries e WHERE e.audio_path = objects.name)
    )
  );

CREATE POLICY "Kids remove their own unposted story audio"
  ON storage.objects FOR DELETE TO authenticated
  USING (
    bucket_id = 'story-audio'
    AND (storage.foldername(name))[1] = (SELECT auth.uid())::text
    AND NOT EXISTS (SELECT 1 FROM public.story_entries e WHERE e.audio_path = objects.name)
  );