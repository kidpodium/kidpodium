import type { AgeGroup } from "@/lib/profile";

export type Debate = { slug: string; ageGroup: AgeGroup; title: string; text: string };

/** Sample topics until live rounds open. */
export const DEBATES: Debate[] = [
  {
    ageGroup: "9-12",
    slug: "homework-optional",
    title: "Should homework be optional?",
    text: "Argue for free evenings or for extra practice — and back it up with reasons.",
  },
  {
    ageGroup: "9-12",
    slug: "zoos-good-for-animals",
    title: "Are zoos good for animals?",
    text: "Weigh up conservation and care against life in the wild.",
  },
  {
    ageGroup: "12-15",
    slug: "phones-in-class",
    title: "Should phones be allowed in class?",
    text: "Learning tool or distraction? Make your strongest case.",
  },
  {
    ageGroup: "12-15",
    slug: "space-exploration-cost",
    title: "Is space exploration worth the cost?",
    text: "Compare big discoveries with problems to solve here on Earth.",
  },
  {
    ageGroup: "15-18",
    slug: "voting-at-16",
    title: "Should voting start at 16?",
    text: "Debate rights, responsibility and who gets a say in the future.",
  },
  {
    ageGroup: "15-18",
    slug: "ai-and-jobs",
    title: "Will AI create more jobs than it replaces?",
    text: "Use evidence and examples to predict the world of work.",
  },
];

/** A child sees only the debates for their own age group. */
export function debatesForAgeGroup(ageGroup: AgeGroup | null): Debate[] {
  return ageGroup ? DEBATES.filter((debate) => debate.ageGroup === ageGroup) : [];
}

export function findDebate(slug: string): Debate | undefined {
  return DEBATES.find((debate) => debate.slug === slug);
}

export const SIDES = [
  { value: "for", label: "For" },
  { value: "against", label: "Against" },
] as const;

export type Side = (typeof SIDES)[number]["value"];

/** A recorded turn is at most 5 minutes long. */
export const MAX_RECORDING_SECONDS = 5 * 60;

/**
 * A child may record again only after another child has recorded on the same topic,
 * so they can record when the newest turn is not their own. The database enforces this too.
 */
export function canRecordNext(
  turns: { user_id: string; created_at: string }[],
  userId: string,
): boolean {
  let latest: { user_id: string; created_at: string } | undefined;
  for (const turn of turns) {
    if (!latest || Date.parse(turn.created_at) > Date.parse(latest.created_at)) latest = turn;
  }
  return latest?.user_id !== userId;
}

/** Shows seconds as m:ss. */
export function formatDuration(seconds: number): string {
  const whole = Math.max(0, Math.floor(seconds));
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, "0")}`;
}
