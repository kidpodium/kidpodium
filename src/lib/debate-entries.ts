import { queryOptions } from "@tanstack/react-query";

import { supabase } from "@/integrations/supabase/client";
import type { Side } from "@/lib/debates";

const BUCKET = "debate-audio";

export type DebateTurn = {
  id: string;
  user_id: string;
  side: Side;
  duration_seconds: number;
  speaker_name: string;
  created_at: string;
  audioUrl: string | null;
};

/** Recorded turns on one topic, newest first. Only the child's own age group is returned. */
export const debateTurnsOptions = (slug: string) =>
  queryOptions({
    queryKey: ["debate-turns", slug],
    queryFn: async (): Promise<DebateTurn[]> => {
      const { data, error } = await supabase
        .from("debate_entries")
        .select("id, user_id, side, audio_path, duration_seconds, speaker_name, created_at")
        .eq("debate_slug", slug)
        .order("created_at", { ascending: false })
        .limit(100);
      if (error) throw error;
      if (data.length === 0) return [];

      const { data: signed } = await supabase.storage.from(BUCKET).createSignedUrls(
        data.map((row) => row.audio_path),
        60 * 60,
      );
      const urlByPath = new Map((signed ?? []).map((item) => [item.path, item.signedUrl]));

      return data.map((row) => ({
        id: row.id,
        user_id: row.user_id,
        side: row.side === "against" ? "against" : "for",
        duration_seconds: row.duration_seconds,
        speaker_name: row.speaker_name,
        created_at: row.created_at,
        audioUrl: urlByPath.get(row.audio_path) ?? null,
      }));
    },
  });

export class WaitForAnotherSpeakerError extends Error {}

/** Uploads the recording, then adds the turn. The database refuses a second turn in a row. */
export async function postDebateTurn(input: {
  slug: string;
  side: Side;
  userId: string;
  audio: Blob;
  seconds: number;
}) {
  const type = input.audio.type.split(";")[0] || "audio/webm";
  const extension = type.includes("mp4") ? "mp4" : type.includes("ogg") ? "ogg" : "webm";
  const path = `${input.userId}/${crypto.randomUUID()}.${extension}`;

  const upload = await supabase.storage
    .from(BUCKET)
    .upload(path, input.audio, { contentType: type });
  if (upload.error) throw upload.error;

  const { error } = await supabase.from("debate_entries").insert({
    debate_slug: input.slug,
    side: input.side,
    user_id: input.userId,
    audio_path: path,
    duration_seconds: input.seconds,
  });
  if (error) {
    await supabase.storage.from(BUCKET).remove([path]);
    if (error.message.includes("WAIT_FOR_ANOTHER_SPEAKER")) {
      throw new WaitForAnotherSpeakerError();
    }
    throw error;
  }
}
