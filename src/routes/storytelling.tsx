import { createFileRoute } from "@tanstack/react-router";
import { BookOpen } from "lucide-react";

import { ContentPage } from "@/components/ContentPage";
import { STORY_COINS } from "@/lib/coins";
import { STORY_TOPICS } from "@/lib/stories";

const title = "Storytelling Studio | KidPodium";
const description =
  "Turn your ideas into stories people remember, with prompts that spark imagination and a stage to share them.";

export const Route = createFileRoute("/storytelling")({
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
      icon={BookOpen}
      eyebrow="Storytelling Studio"
      title="Tell a story worth hearing"
      intro={description}
      note={`Tell a story on any topic and earn ${STORY_COINS} coins`}
      items={STORY_TOPICS.map((topic) => ({
        tag: topic.tag,
        title: topic.title,
        text: topic.text,
        link: { to: "/storytelling/$slug", params: { slug: topic.slug } },
        linkLabel: "Tell this story",
      }))}
    />
  );
}
