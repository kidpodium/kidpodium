import { findDebate } from "@/lib/debates";
import { findStoryTopic } from "@/lib/stories";

/** Bonus coin rules. The database awards the coins; these mirror its rules for the screen. */
export const SIGNUP_COINS = 25;
export const DEBATE_COINS = 5;
/** A debate recording must be longer than this to earn coins. */
export const DEBATE_COIN_MIN_SECONDS = 60;
export const STORY_COINS = 15;

export type CoinAward = { reason: string; topic_slug: string; amount: number };

export function coinBalance(awards: CoinAward[]): number {
  return awards.reduce((total, award) => total + award.amount, 0);
}

const alreadyAwarded = (awards: CoinAward[], reason: string, slug: string) =>
  awards.some((award) => award.reason === reason && award.topic_slug === slug);

/** Coins a debate recording will earn: only when longer than a minute, once per topic. */
export function debateCoinsFor(awards: CoinAward[], slug: string, seconds: number): number {
  if (seconds <= DEBATE_COIN_MIN_SECONDS) return 0;
  return alreadyAwarded(awards, "debate", slug) ? 0 : DEBATE_COINS;
}

/** Coins a story will earn: once per topic. */
export function storyCoinsFor(awards: CoinAward[], slug: string): number {
  return alreadyAwarded(awards, "story", slug) ? 0 : STORY_COINS;
}

/** Why the coins were given, as shown in the coins list. */
export function coinReasonLabel(award: Pick<CoinAward, "reason" | "topic_slug">): string {
  if (award.reason === "signup") return "Joining bonus";
  if (award.reason === "debate") {
    const title = findDebate(award.topic_slug)?.title ?? "a debate";
    return `Awarded for participating in the debate: ${title}`;
  }
  if (award.reason === "story") {
    const title = findStoryTopic(award.topic_slug)?.title ?? "a story topic";
    return `Awarded for sharing a story: ${title}`;
  }
  return "Bonus coins";
}
