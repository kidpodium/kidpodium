DROP POLICY "Kids play debate audio they are allowed to hear" ON storage.objects;

CREATE POLICY "Kids play debate audio they are allowed to hear"
  ON storage.objects FOR SELECT TO authenticated
  USING (
    bucket_id = 'debate-audio'
    AND (
      (storage.foldername(name))[1] = (SELECT auth.uid())::text
      OR EXISTS (
        SELECT 1
        FROM public.debate_entries e
        JOIN public.profiles p ON p.id = (SELECT auth.uid())
        WHERE e.audio_path = objects.name
          AND e.age_group = public.age_group_of(p.date_of_birth)
      )
    )
  );