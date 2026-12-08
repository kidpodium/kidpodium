CREATE FUNCTION public.age_group_of(_dob date)
RETURNS text
LANGUAGE sql
STABLE
SET search_path = public
AS $$
  SELECT CASE
    WHEN _dob IS NULL THEN NULL
    WHEN extract(year FROM age(current_date, _dob)) BETWEEN 9 AND 11 THEN '9-12'
    WHEN extract(year FROM age(current_date, _dob)) BETWEEN 12 AND 14 THEN '12-15'
    WHEN extract(year FROM age(current_date, _dob)) BETWEEN 15 AND 18 THEN '15-18'
    ELSE NULL
  END
$$;

CREATE FUNCTION public.my_age_group()
RETURNS text
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT public.age_group_of(date_of_birth) FROM public.profiles WHERE id = auth.uid()
$$;

REVOKE EXECUTE ON FUNCTION public.my_age_group() FROM public, anon;
GRANT EXECUTE ON FUNCTION public.my_age_group() TO authenticated, service_role;

CREATE TABLE public.debate_entries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  debate_slug text NOT NULL CHECK (char_length(debate_slug) BETWEEN 1 AND 120),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  side text NOT NULL CHECK (side IN ('for', 'against')),
  audio_path text NOT NULL UNIQUE,
  duration_seconds integer NOT NULL CHECK (duration_seconds BETWEEN 1 AND 300),
  speaker_name text NOT NULL DEFAULT '',
  age_group text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX debate_entries_slug_created_idx ON public.debate_entries (debate_slug, created_at DESC);
CREATE INDEX debate_entries_user_id_idx ON public.debate_entries (user_id);

GRANT SELECT, INSERT ON public.debate_entries TO authenticated;
GRANT ALL ON public.debate_entries TO service_role;

ALTER TABLE public.debate_entries ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Kids hear debate turns from their own age group"
  ON public.debate_entries FOR SELECT TO authenticated
  USING (age_group = public.my_age_group());

CREATE POLICY "Kids add their own debate turns"
  ON public.debate_entries FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- Fills in the speaker's first name and age group from their profile and enforces turn-taking.
CREATE FUNCTION public.prepare_debate_entry()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  _name text;
  _dob date;
  _group text;
  _last_speaker uuid;
BEGIN
  IF auth.uid() IS NULL OR NEW.user_id <> auth.uid() THEN
    RAISE EXCEPTION 'NOT_SIGNED_IN';
  END IF;

  SELECT full_name, date_of_birth INTO _name, _dob FROM public.profiles WHERE id = NEW.user_id;
  _group := public.age_group_of(_dob);
  IF _group IS NULL THEN
    RAISE EXCEPTION 'PROFILE_INCOMPLETE';
  END IF;

  IF NEW.audio_path NOT LIKE NEW.user_id::text || '/%' THEN
    RAISE EXCEPTION 'BAD_AUDIO_PATH';
  END IF;

  -- One writer per topic at a time, so two posts cannot both pass the turn check.
  PERFORM pg_advisory_xact_lock(hashtext(NEW.debate_slug));

  SELECT user_id INTO _last_speaker
  FROM public.debate_entries
  WHERE debate_slug = NEW.debate_slug
  ORDER BY created_at DESC, id DESC
  LIMIT 1;

  IF _last_speaker = NEW.user_id THEN
    RAISE EXCEPTION 'WAIT_FOR_ANOTHER_SPEAKER';
  END IF;

  NEW.speaker_name := split_part(btrim(_name), ' ', 1);
  NEW.age_group := _group;
  NEW.created_at := clock_timestamp();
  RETURN NEW;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.prepare_debate_entry() FROM public, anon, authenticated;

CREATE TRIGGER debate_entries_prepare
  BEFORE INSERT ON public.debate_entries
  FOR EACH ROW EXECUTE FUNCTION public.prepare_debate_entry();

CREATE POLICY "Kids upload debate audio to their own folder"
  ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'debate-audio' AND (storage.foldername(name))[1] = auth.uid()::text);

CREATE POLICY "Kids play debate audio they are allowed to hear"
  ON storage.objects FOR SELECT TO authenticated
  USING (
    bucket_id = 'debate-audio'
    AND (
      (storage.foldername(name))[1] = auth.uid()::text
      OR EXISTS (SELECT 1 FROM public.debate_entries e WHERE e.audio_path = objects.name)
    )
  );

CREATE POLICY "Kids remove their own unposted debate audio"
  ON storage.objects FOR DELETE TO authenticated
  USING (
    bucket_id = 'debate-audio'
    AND (storage.foldername(name))[1] = auth.uid()::text
    AND NOT EXISTS (SELECT 1 FROM public.debate_entries e WHERE e.audio_path = objects.name)
  );