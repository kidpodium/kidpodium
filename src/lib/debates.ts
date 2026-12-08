import type { AgeGroup } from "@/lib/profile";

export type Debate = { ageGroup: AgeGroup; title: string; text: string };

/** Sample topics until live rounds open. */
export const DEBATES: Debate[] = [
  {
    ageGroup: "9-12",
    title: "Should homework be optional?",
    text: "Argue for free evenings or for extra practice — and back it up with reasons.",
  },
  {
    ageGroup: "9-12",
    title: "Are zoos good for animals?",
    text: "Weigh up conservation and care against life in the wild.",
  },
  {
    ageGroup: "12-15",
    title: "Should phones be allowed in class?",
    text: "Learning tool or distraction? Make your strongest case.",
  },
  {
    ageGroup: "12-15",
    title: "Is space exploration worth the cost?",
    text: "Compare big discoveries with problems to solve here on Earth.",
  },
  {
    ageGroup: "15-18",
    title: "Should voting start at 16?",
    text: "Debate rights, responsibility and who gets a say in the future.",
  },
  {
    ageGroup: "15-18",
    title: "Will AI create more jobs than it replaces?",
    text: "Use evidence and examples to predict the world of work.",
  },
];

/** A child sees only the debates for their own age group. */
export function debatesForAgeGroup(ageGroup: AgeGroup | null): Debate[] {
  return ageGroup ? DEBATES.filter((debate) => debate.ageGroup === ageGroup) : [];
}
