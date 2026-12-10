import { useMutation, useQuery, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { Link, createFileRoute, notFound, useRouter } from "@tanstack/react-router";
import { ArrowLeft, Coins, Heart, MessageCircle, Send } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { AudioRecorder } from "@/components/AudioRecorder";
import { PageShell } from "@/components/PageShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/hooks/use-auth";
import { coinAwardsOptions } from "@/lib/coin-awards";
import { STORY_COINS, storyCoinsFor } from "@/lib/coins";
import { MAX_RECORDING_SECONDS, formatDuration } from "@/lib/debates";
import { MAX_COMMENT_LENGTH, commentSchema, findStoryTopic } from "@/lib/stories";
import {
  type Story,
  addStoryComment,
  postStory,
  setStoryLike,
  storiesOptions,
} from "@/lib/story-entries";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/storytelling/$slug")({
  loader: async ({ params, context }) => {
    const topic = findStoryTopic(params.slug);
    if (!topic) throw notFound();
    await context.queryClient.ensureQueryData(storiesOptions(topic.slug));
    return { topic };
  },
  head: ({ loaderData }) => {
    const title = loaderData ? `${loaderData.topic.title} | KidPodium` : "Story | KidPodium";
    const description = loaderData?.topic.text ?? "Tell a story on KidPodium.";
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary" },
        ...(loaderData ? [] : [{ name: "robots", content: "noindex" }]),
      ],
    };
  },
  component: Page,
  errorComponent: LoadError,
  notFoundComponent: Missing,
});

function Notice({
  title,
  text,
  children,
}: {
  title: string;
  text: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="rounded-3xl border bg-card p-6 text-center">
      <h2 className="text-xl font-semibold">{title}</h2>
      <p className="mt-2 text-muted-foreground">{text}</p>
      {children}
    </div>
  );
}

function Missing() {
  return (
    <PageShell>
      <div className="mx-auto w-full max-w-xl px-4 py-16">
        <Notice title="We couldn't find that story topic" text="It may have been moved or closed.">
          <Button asChild variant="hero" size="lg" className="mt-4">
            <Link to="/storytelling">Browse story topics</Link>
          </Button>
        </Notice>
      </div>
    </PageShell>
  );
}

function LoadError({ reset }: { reset: () => void }) {
  const router = useRouter();
  return (
    <PageShell>
      <div className="mx-auto w-full max-w-xl px-4 py-16">
        <Notice title="These stories didn't load" text="Check your connection and try again.">
          <Button
            variant="hero"
            size="lg"
            className="mt-4"
            onClick={() => {
              void router.invalidate();
              reset();
            }}
          >
            Try again
          </Button>
        </Notice>
      </div>
    </PageShell>
  );
}

const shortDate = (value: string) =>
  new Date(value).toLocaleDateString(undefined, { day: "numeric", month: "short" });

function StoryCard({ story, userId, slug }: { story: Story; userId: string; slug: string }) {
  const queryClient = useQueryClient();
  const [draft, setDraft] = useState("");
  const [problem, setProblem] = useState<string | null>(null);
  const refresh = () => queryClient.invalidateQueries({ queryKey: storiesOptions(slug).queryKey });

  const like = useMutation({
    mutationFn: setStoryLike,
    onError: () => toast.error("We couldn't save your like. Please try again."),
    onSettled: refresh,
  });
  const comment = useMutation({
    mutationFn: addStoryComment,
    onSuccess: () => setDraft(""),
    onError: () => toast.error("We couldn't post your comment. Please try again."),
    onSettled: refresh,
  });

  const liked = story.likedBy.includes(userId);
  const name = story.user_id === userId ? "You" : story.speaker_name;
  const inputId = `comment-${story.id}`;

  return (
    <li className="rounded-3xl border bg-card p-5">
      <div className="flex flex-wrap items-center gap-2">
        <span className="font-bold">{name}</span>
        <span className="text-sm text-muted-foreground">
          {formatDuration(story.duration_seconds)} · {shortDate(story.created_at)}
        </span>
      </div>
      {story.audioUrl ? (
        <audio controls preload="none" src={story.audioUrl} className="mt-3 w-full" />
      ) : (
        <p className="mt-3 text-sm text-muted-foreground">
          This recording isn't available right now.
        </p>
      )}

      <div className="mt-3 flex items-center gap-4">
        <button
          type="button"
          aria-pressed={liked}
          aria-label={liked ? "Unlike this story" : "Like this story"}
          disabled={like.isPending}
          onClick={() => like.mutate({ storyId: story.id, userId, liked: !liked })}
          className={cn(
            "inline-flex h-11 items-center gap-2 rounded-full border-2 px-4 font-bold transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-hidden disabled:opacity-60",
            liked
              ? "border-primary bg-primary text-primary-foreground"
              : "border-border bg-background hover:border-primary",
          )}
        >
          <Heart className={cn("size-5", liked && "fill-current")} />
          <span data-testid="like-count">{story.likedBy.length}</span>
        </button>
        <span className="inline-flex items-center gap-1.5 text-sm font-bold text-muted-foreground">
          <MessageCircle className="size-4" />
          {story.comments.length} {story.comments.length === 1 ? "comment" : "comments"}
        </span>
      </div>

      {story.comments.length > 0 ? (
        <ul className="mt-4 space-y-2">
          {story.comments.map((item) => (
            <li key={item.id} className="rounded-2xl bg-secondary px-4 py-2.5 text-sm">
              <span className="font-extrabold">
                {item.user_id === userId ? "You" : item.commenter_name}
              </span>{" "}
              <span className="break-words">{item.body}</span>
            </li>
          ))}
        </ul>
      ) : null}

      <form
        className="mt-4 grid grid-cols-[minmax(0,1fr)_auto] gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          const parsed = commentSchema.safeParse(draft);
          if (!parsed.success) {
            setProblem(parsed.error.issues[0]?.message ?? "Check your comment.");
            return;
          }
          comment.mutate({ storyId: story.id, userId, body: parsed.data });
        }}
      >
        <label htmlFor={inputId} className="sr-only">
          Comment on {story.user_id === userId ? "your" : `${story.speaker_name}'s`} story
        </label>
        <Input
          id={inputId}
          value={draft}
          maxLength={MAX_COMMENT_LENGTH}
          placeholder="Say something kind…"
          className="h-11 rounded-full px-4"
          onChange={(event) => {
            setDraft(event.target.value);
            setProblem(null);
          }}
        />
        <Button type="submit" className="h-11 rounded-full" disabled={comment.isPending}>
          <Send /> Post
        </Button>
        {problem ? (
          <p role="alert" className="col-span-2 text-sm font-bold text-destructive">
            {problem}
          </p>
        ) : null}
      </form>
    </li>
  );
}

function Page() {
  const { topic } = Route.useLoaderData();
  const { user, profile, isLoading, profileLoading } = useAuth();
  const queryClient = useQueryClient();
  const storiesQuery = storiesOptions(topic.slug);
  const { data: stories } = useSuspenseQuery(storiesQuery);
  const coinsQuery = coinAwardsOptions(user?.id ?? "");
  const { data: awards } = useQuery({ ...coinsQuery, enabled: !!user });
  const willEarn = awards ? storyCoinsFor(awards, topic.slug) : 0;

  const post = useMutation({
    mutationFn: postStory,
    onSuccess: () =>
      toast.success(
        willEarn > 0
          ? `Your story is posted! You earned ${willEarn} coins.`
          : "Your story is posted!",
      ),
    onError: () => toast.error("We couldn't post your story. Please try again."),
    onSettled: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: storiesQuery.queryKey }),
        queryClient.invalidateQueries({ queryKey: coinsQuery.queryKey }),
      ]),
  });

  const loading = isLoading || profileLoading;

  return (
    <PageShell>
      <section className="bg-soft-gradient">
        <div className="mx-auto max-w-3xl px-4 py-10">
          <Link
            to="/storytelling"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-primary hover:underline"
          >
            <ArrowLeft className="size-4" /> All story topics
          </Link>
          <p className="mt-5">
            <span className="inline-block rounded-full bg-accent px-3 py-1 text-xs font-bold text-accent-foreground">
              {topic.tag}
            </span>
          </p>
          <h1 className="mt-3 text-3xl font-semibold text-balance sm:text-4xl">{topic.title}</h1>
          <p className="mt-3 text-lg text-muted-foreground">{topic.text}</p>
        </div>
      </section>

      <section className="mx-auto w-full max-w-3xl space-y-8 px-4 py-10">
        {loading || !user ? null : !profile ? (
          <Notice title="Finish your profile to join in" text="Then you can tell and hear stories.">
            <Button asChild variant="hero" size="lg" className="mt-4">
              <Link to="/profile-setup">Finish my profile</Link>
            </Button>
          </Notice>
        ) : (
          <>
            <div className="space-y-3">
              <AudioRecorder
                // A fresh recorder after each posted story.
                key={stories.length}
                title="Tell your story"
                hint={`Record up to ${MAX_RECORDING_SECONDS / 60} minutes, listen back, then post.`}
                postLabel="Post my story"
                posting={post.isPending}
                onPost={(take) => post.mutate({ ...take, slug: topic.slug, userId: user.id })}
              />
              {willEarn > 0 ? (
                <p className="flex items-center justify-center gap-2 text-sm font-bold text-muted-foreground">
                  <Coins className="size-4" /> Post a story on this topic to earn {STORY_COINS}{" "}
                  coins.
                </p>
              ) : null}
            </div>

            <div>
              <h2 className="text-2xl font-semibold">Stories on this topic</h2>
              {stories.length === 0 ? (
                <p className="mt-3 text-muted-foreground">
                  No stories yet. Be the first to tell one!
                </p>
              ) : (
                <ol className="mt-4 space-y-4">
                  {stories.map((story) => (
                    <StoryCard key={story.id} story={story} userId={user.id} slug={topic.slug} />
                  ))}
                </ol>
              )}
            </div>
          </>
        )}
      </section>
    </PageShell>
  );
}
