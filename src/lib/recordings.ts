import { supabase } from "@/integrations/supabase/client";

/** Uploads a recording into the child's own folder and returns its path. */
export async function uploadRecording(bucket: string, userId: string, audio: Blob) {
  const type = audio.type.split(";")[0] || "audio/webm";
  const extension = type.includes("mp4") ? "mp4" : type.includes("ogg") ? "ogg" : "webm";
  const path = `${userId}/${crypto.randomUUID()}.${extension}`;
  const { error } = await supabase.storage.from(bucket).upload(path, audio, { contentType: type });
  if (error) throw error;
  return path;
}

/** One-hour play links for private recordings, by path. */
export async function signedAudioUrls(bucket: string, paths: string[]) {
  if (paths.length === 0) return new Map<string | null, string>();
  const { data } = await supabase.storage.from(bucket).createSignedUrls(paths, 60 * 60);
  return new Map((data ?? []).map((item) => [item.path, item.signedUrl]));
}
