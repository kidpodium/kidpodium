-- Each story carries its own like total, so nobody needs to read other kids' likes.
ALTER TABLE public.story_entries ADD COLUMN like_count integer NOT NULL DEFAULT 0;

UPDATE public.story_entries e
SET like_count = (SELECT count(*) FROM public.story_likes l WHERE l.story_id = e.id);

ALTER TABLE public.story_entries ADD CONSTRAINT story_entries_like_count_not_negative CHECK (like_count >= 0);

-- Kids may only send the fields of their own story; the like total is set by the database.
REVOKE INSERT ON public.story_entries FROM authenticated;
GRANT INSERT (story_slug, user_id, audio_path, duration_seconds) ON public.story_entries TO authenticated;

CREATE FUNCTION public.sync_story_like_count()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    UPDATE public.story_entries SET like_count = like_count + 1 WHERE id = NEW.story_id;
    RETURN NEW;
  END IF;
  UPDATE public.story_entries SET like_count = greatest(like_count - 1, 0) WHERE id = OLD.story_id;
  RETURN OLD;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.sync_story_like_count() FROM public, anon, authenticated;

CREATE TRIGGER story_likes_sync_count
  AFTER INSERT OR DELETE ON public.story_likes
  FOR EACH ROW EXECUTE FUNCTION public.sync_story_like_count();

-- A child sees only their own likes.
DROP POLICY "Signed-in kids see story likes" ON public.story_likes;

CREATE POLICY "Kids see their own likes"
  ON public.story_likes FOR SELECT TO authenticated
  USING ((SELECT auth.uid()) = user_id);