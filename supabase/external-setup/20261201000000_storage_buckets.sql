-- Private buckets for recordings. Lovable Cloud creates these outside migrations, so an
-- external Supabase project needs them here. A new bucket needs a new file in this folder.
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES
  ('debate-audio', 'debate-audio', false, 10485760, ARRAY['audio/*']),
  ('story-audio', 'story-audio', false, 10485760, ARRAY['audio/*'])
ON CONFLICT (id) DO UPDATE
SET public = EXCLUDED.public,
    file_size_limit = EXCLUDED.file_size_limit,
    allowed_mime_types = EXCLUDED.allowed_mime_types;
