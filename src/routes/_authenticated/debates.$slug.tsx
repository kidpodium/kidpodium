import { useMutation, useQuery, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { Link, createFileRoute, notFound, useRouter } from "@tanstack/react-router";
import { ArrowLeft, Coins, Hourglass } from "lucide-react";
import { toast } from "sonner";

import { DebateRecorder } from "@/components/DebateRecorder";
import { PageShell } from "@/components/PageShell";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import { coinAwardsOptions } from "@/lib/coin-awards";
import { DEBATE_COINS, debateCoinsFor } from "@/lib/coins";
import {
  WaitForAnotherSpeakerError,
  debateTurnsOptions,
  postDebateTurn,
} from "@/lib/debate-entries";
import { SIDES, type Side, canRecordNext, findDebate, formatDuration } from "@/lib/debates";
import { AGE_GROUPS, ageGroupFromDob } from "@/lib/profile";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/debates/$slug")({
  loader: async ({ params, context }) => {
    const debate = findDebate(params.slug);
    if (!debate) throw notFound();
    await context.queryClient.ensureQueryData(debateTurnsOptions(debate.slug));
    return { debate };
  },
  head: ({ loaderData }) => {
    const title = loaderData ? `${loaderData.debate.title} | KidPodium` : "Debate | KidPodium";
    const description = loaderData?.debate.text ?? "Join a debate on KidPodium.";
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

const sideLabel = (side: Side) => SIDES.find((option) => option.value === side)?.label ?? side;

function BackLink() {
  return (
    <Link
      to="/debates"
      className="inline-flex items-center gap-1.5 text-sm font-bold text-primary hover:underline"
    >
      <ArrowLeft className="size-4" /> All debates
    </Link>
  );
}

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
        <Notice title="We couldn't find that debate" text="It may have been moved or closed.">
          <Button asChild variant="hero" size="lg" className="mt-4">
            <Link to="/debates">Browse debates</Link>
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
        <Notice title="This debate didn't load" text="Check your connection and try again.">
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

function Page() {
  const { debate } = Route.useLoaderData();
  const { user, profile, isLoading, profileLoading } = useAuth();
  const queryClient = useQueryClient();
  const turnsQuery = debateTurnsOptions(debate.slug);
  const { data: turns } = useSuspenseQuery(turnsQuery);

  const coinsQuery = coinAwardsOptions(user?.id ?? "");
  const { data: awards } = useQuery({ ...coinsQuery, enabled: !!user });
  const canEarn = !!awards && debateCoinsFor(awards, debate.slug, Infinity) > 0;

  const post = useMutation({
    mutationFn: postDebateTurn,
    onSuccess: (_result, input) => {
      const earned = awards ? debateCoinsFor(awards, debate.slug, input.seconds) : 0;
      toast.success(
        earned > 0 ? `Your turn is posted! You earned ${earned} coins.` : "Your turn is posted!",
      );
    },
    onError: (error) =>
      toast.error(
        error instanceof WaitForAnotherSpeakerError
          ? "Wait for another speaker before your next turn."
          : "We couldn't post your recording. Please try again.",
      ),
    onSettled: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: turnsQuery.queryKey }),
        queryClient.invalidateQueries({ queryKey: coinsQuery.queryKey }),
      ]),
  });

  const loading = isLoading || profileLoading;
  const ageGroup = ageGroupFromDob(profile?.date_of_birth);
  const groupLabel = AGE_GROUPS.find((group) => group.value === debate.ageGroup)?.label;
  const myTurn = !!user && canRecordNext(turns, user.id);

  return (
    <PageShell>
      <section className="bg-soft-gradient">
        <div className="mx-auto max-w-3xl px-4 py-10">
          <BackLink />
          <p className="mt-5">
            <span className="inline-block rounded-full bg-accent px-3 py-1 text-xs font-bold text-accent-foreground">
              {groupLabel}
            </span>
          </p>
          <h1 className="mt-3 text-3xl font-semibold text-balance sm:text-4xl">{debate.title}</h1>
          <p className="mt-3 text-lg text-muted-foreground">{debate.text}</p>
        </div>
      </section>

      <section className="mx-auto w-full max-w-3xl space-y-8 px-4 py-10">
        {loading || !user ? null : ageGroup !== debate.ageGroup ? (
          <Notice
            title={
              ageGroup ? "This debate is for another age group" : "Finish your profile to join in"
            }
            text={
              ageGroup
                ? `It is open to speakers aged ${groupLabel}.`
                : "We need your date of birth to open the debates for your age."
            }
          >
            <Button asChild variant="hero" size="lg" className="mt-4">
              {ageGroup ? (
                <Link to="/debates">See my debates</Link>
              ) : (
                <Link to="/profile-setup">Update my profile</Link>
              )}
            </Button>
          </Notice>
        ) : (
          <>
            {myTurn && canEarn ? (
              <p className="flex items-center justify-center gap-2 text-sm font-bold text-muted-foreground">
                <Coins className="size-4" /> Speak for more than 1 minute to earn {DEBATE_COINS}{" "}
                coins on this topic.
              </p>
            ) : null}
            {myTurn ? (
              <DebateRecorder
                // A fresh recorder after each posted turn.
                key={turns.length}
                posting={post.isPending}
                onPost={(take) => post.mutate({ ...take, slug: debate.slug, userId: user.id })}
              />
            ) : (
              <div className="rounded-3xl border bg-card p-6 text-center">
                <span className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-sun text-sun-foreground">
                  <Hourglass className="size-6" />
                </span>
                <h2 className="mt-3 text-xl font-semibold">Waiting for another speaker</h2>
                <p className="mt-2 text-muted-foreground">
                  You can record again once someone else adds a turn, for or against.
                </p>
              </div>
            )}

            <div>
              <h2 className="text-2xl font-semibold">The debate so far</h2>
              {turns.length === 0 ? (
                <p className="mt-3 text-muted-foreground">
                  No one has spoken yet. Be the first voice!
                </p>
              ) : (
                <ol className="mt-4 space-y-4">
                  {turns.map((turn) => (
                    <li key={turn.id} className="rounded-3xl border bg-card p-5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={cn(
                            "rounded-full px-3 py-1 text-xs font-extrabold",
                            turn.side === "for"
                              ? "bg-primary text-primary-foreground"
                              : "bg-navy text-navy-foreground",
                          )}
                        >
                          {sideLabel(turn.side)}
                        </span>
                        <span className="font-bold">
                          {turn.user_id === user.id ? "You" : turn.speaker_name}
                        </span>
                        <span className="text-sm text-muted-foreground">
                          {formatDuration(turn.duration_seconds)} ·{" "}
                          {new Date(turn.created_at).toLocaleDateString(undefined, {
                            day: "numeric",
                            month: "short",
                          })}
                        </span>
                      </div>
                      {turn.audioUrl ? (
                        <audio
                          controls
                          preload="none"
                          src={turn.audioUrl}
                          className="mt-3 w-full"
                        />
                      ) : (
                        <p className="mt-3 text-sm text-muted-foreground">
                          This recording isn't available right now.
                        </p>
                      )}
                    </li>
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
