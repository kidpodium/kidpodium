import { createFileRoute } from "@tanstack/react-router";
import { Swords } from "lucide-react";

import { ContentPage } from "@/components/ContentPage";

const title = "Debate Arena | KidPodium";
const description =
  "Pick a side, build your case and debate kids your own age on topics that matter to you.";

export const Route = createFileRoute("/debates")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Page,
});

function Page() {
  return (
    <ContentPage
      icon={Swords}
      eyebrow="Debate Arena"
      title="Browse debates"
      intro={description}
      note="Sample topics — live rounds are opening soon"
      items={[
        {
          tag: "9–12 years",
          title: "Should homework be optional?",
          text: "Argue for free evenings or for extra practice — and back it up with reasons.",
        },
        {
          tag: "9–12 years",
          title: "Are zoos good for animals?",
          text: "Weigh up conservation and care against life in the wild.",
        },
        {
          tag: "12–15 years",
          title: "Should phones be allowed in class?",
          text: "Learning tool or distraction? Make your strongest case.",
        },
        {
          tag: "12–15 years",
          title: "Is space exploration worth the cost?",
          text: "Compare big discoveries with problems to solve here on Earth.",
        },
        {
          tag: "15–18 years",
          title: "Should voting start at 16?",
          text: "Debate rights, responsibility and who gets a say in the future.",
        },
        {
          tag: "15–18 years",
          title: "Will AI create more jobs than it replaces?",
          text: "Use evidence and examples to predict the world of work.",
        },
      ]}
    />
  );
}
