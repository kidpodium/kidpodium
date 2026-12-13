import { describe, expect, it } from "vitest";

import {
  SIGNUP_COINS,
  coinBalance,
  coinReasonLabel,
  debateCoinsFor,
  storyCoinsFor,
  type CoinAward,
} from "@/lib/coins";
import { STORY_TOPICS, commentSchema, findStoryTopic } from "@/lib/stories";

const signup: CoinAward = { reason: "signup", topic_slug: "", amount: 25 };

describe("bonus coins", () => {
  it("gives 25 coins on sign-up", () => {
    expect(SIGNUP_COINS).toBe(25);
    expect(coinBalance([signup])).toBe(25);
  });

  it("gives 5 coins for a debate recording longer than 1 minute", () => {
    expect(debateCoinsFor([signup], "phones-in-class", 61)).toBe(5);
    expect(debateCoinsFor([signup], "phones-in-class", 60)).toBe(0);
    expect(debateCoinsFor([signup], "phones-in-class", 20)).toBe(0);
  });

  it("gives debate coins only once per topic", () => {
    const awards = [signup, { reason: "debate", topic_slug: "phones-in-class", amount: 5 }];
    expect(debateCoinsFor(awards, "phones-in-class", 200)).toBe(0);
    expect(debateCoinsFor(awards, "voting-at-16", 200)).toBe(5);
  });

  it("gives 15 coins for a story, once per topic", () => {
    expect(storyCoinsFor([signup], "letter-from-2075")).toBe(15);
    const awards = [signup, { reason: "story", topic_slug: "letter-from-2075", amount: 15 }];
    expect(storyCoinsFor(awards, "letter-from-2075")).toBe(0);
    expect(storyCoinsFor(awards, "a-time-i-was-brave")).toBe(15);
    expect(coinBalance(awards)).toBe(40);
  });
});

describe("coins list reasons", () => {
  it("calls the sign-up coins a joining bonus", () => {
    expect(coinReasonLabel(signup)).toBe("Joining bonus");
  });

  it("names the topic the coins were awarded for", () => {
    expect(coinReasonLabel({ reason: "debate", topic_slug: "phones-in-class" })).toBe(
      "Awarded for participating in the debate: Should phones be allowed in class?",
    );
    expect(coinReasonLabel({ reason: "story", topic_slug: "a-time-i-was-brave" })).toBe(
      "Awarded for sharing a story: A time I was brave",
    );
  });
});

describe("stories", () => {
  it("gives every story topic its own page address", () => {
    const slugs = STORY_TOPICS.map((topic) => topic.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    expect(findStoryTopic("nope")).toBeUndefined();
  });

  it("refuses empty and over-long comments", () => {
    expect(commentSchema.safeParse("   ").success).toBe(false);
    expect(commentSchema.safeParse("a".repeat(301)).success).toBe(false);
    expect(commentSchema.parse("  Great story!  ")).toBe("Great story!");
  });
});
