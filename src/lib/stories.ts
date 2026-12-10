import { z } from "zod";

export type StoryTopic = { slug: string; tag: string; title: string; text: string };

/** Story prompts. Open to every age group. */
export const STORY_TOPICS: StoryTopic[] = [
  {
    slug: "door-not-there-yesterday",
    tag: "Adventure",
    title: "The door that was not there yesterday",
    text: "You find a new door at school. Where does it lead?",
  },
  {
    slug: "a-time-i-was-brave",
    tag: "Real life",
    title: "A time I was brave",
    text: "Share a true moment when you did something that scared you.",
  },
  {
    slug: "if-animals-ran-the-city",
    tag: "Imagination",
    title: "If animals ran the city",
    text: "Describe one day in a town where animals are in charge.",
  },
  {
    slug: "letter-from-2075",
    tag: "Future",
    title: "A letter from the year 2075",
    text: "Tell today's kids what the world looks like fifty years on.",
  },
];

export function findStoryTopic(slug: string): StoryTopic | undefined {
  return STORY_TOPICS.find((topic) => topic.slug === slug);
}

export const MAX_COMMENT_LENGTH = 300;

/** A comment is 1 to 300 characters once the spaces around it are removed. */
export const commentSchema = z
  .string()
  .trim()
  .min(1, "Write a comment first.")
  .max(MAX_COMMENT_LENGTH, `Keep it under ${MAX_COMMENT_LENGTH} characters.`);
