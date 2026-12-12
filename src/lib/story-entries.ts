import { queryOptions } from "@tanstack/react-query";

import { supabase } from "@/integrations/supabase/client";
import { signedAudioUrls, uploadRecording } from "@/lib/recordings";

const BUCKET = "story-audio";

export type StoryComment = {
  id: string;
  user_id: string;
  commenter_name: string;
  body: string;
  created_at: string;
};

export type Story = {
  id: string;
  user_id: string;
  speaker_name: string;
  duration_seconds: number;
  created_at: string;
  audioUrl: string | null;
  likeCount: number;
  /** Whether the signed-in child liked this story. */
  likedByMe: boolean;
  comments: StoryComment[];
};

/** Stories on one topic, newest first, with their likes and comments. All ages. */
export const storiesOptions = (slug: string) =>
  queryOptions({
    queryKey: ["stories", slug],
    queryFn: async (): Promise<Story[]> => {
      const { data, error } = await supabase
        .from("story_entries")
        .select(
          "id, user_id, audio_path, duration_seconds, speaker_name, created_at, like_count, story_likes(user_id), story_comments(id, user_id, commenter_name, body, created_at)",
        )
        .eq("story_slug", slug)
        .order("created_at", { ascending: false })
        .order("created_at", { referencedTable: "story_comments", ascending: true })
        .limit(100);
      if (error) throw error;

      const urlByPath = await signedAudioUrls(
        BUCKET,
        data.map((row) => row.audio_path),
      );

      return data.map((row) => ({
        id: row.id,
        user_id: row.user_id,
        speaker_name: row.speaker_name,
        duration_seconds: row.duration_seconds,
        created_at: row.created_at,
        audioUrl: urlByPath.get(row.audio_path) ?? null,
        likeCount: row.like_count,
        // The database only returns the signed-in child's own likes.
        likedByMe: row.story_likes.length > 0,
        comments: row.story_comments,
      }));
    },
  });

/** Uploads the recording, then posts the story. */
export async function postStory(input: {
  slug: string;
  userId: string;
  audio: Blob;
  seconds: number;
}) {
  const path = await uploadRecording(BUCKET, input.userId, input.audio);
  const { error } = await supabase.from("story_entries").insert({
    story_slug: input.slug,
    user_id: input.userId,
    audio_path: path,
    duration_seconds: input.seconds,
  });
  if (error) {
    await supabase.storage.from(BUCKET).remove([path]);
    throw error;
  }
}

/** Adds the child's like, or takes it back. */
export async function setStoryLike(input: { storyId: string; userId: string; liked: boolean }) {
  if (input.liked) {
    const { error } = await supabase
      .from("story_likes")
      .insert({ story_id: input.storyId, user_id: input.userId });
    // Already liked (a double tap) is fine.
    if (error && error.code !== "23505") throw error;
  } else {
    const { error } = await supabase
      .from("story_likes")
      .delete()
      .eq("story_id", input.storyId)
      .eq("user_id", input.userId);
    if (error) throw error;
  }
}

export async function addStoryComment(input: { storyId: string; userId: string; body: string }) {
  const { error } = await supabase
    .from("story_comments")
    .insert({ story_id: input.storyId, user_id: input.userId, body: input.body });
  if (error) throw error;
}
