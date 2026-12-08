import { createFileRoute } from "@tanstack/react-router";
import { Sparkles } from "lucide-react";

import { ContentPage } from "@/components/ContentPage";

const title = "AI Speech Coach | KidPodium";
const description =
  "Practise a speech and get friendly tips on pace, clarity and confidence so every talk is better than the last.";

export const Route = createFileRoute("/speech-coach")({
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
      icon={Sparkles}
      eyebrow="AI Speech Coach"
      title="Practise with a friendly coach"
      intro={description}
      note="The coach is opening soon — here is what it will help with"
      items={[
        {
          title: "Pace",
          text: "Find out if you are rushing or dragging, and learn to pause for effect.",
        },
        {
          title: "Clarity",
          text: "Spot filler words and get ideas for saying things more simply.",
        },
        {
          title: "Confidence",
          text: "Tips on voice, posture and eye contact that make people listen.",
        },
        { title: "Progress", text: "See how each practice round compares with your last one." },
      ]}
    />
  );
}
