import { createFileRoute } from "@tanstack/react-router";
import { BookOpen } from "lucide-react";

import { ContentPage } from "@/components/ContentPage";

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
      note="Sample prompts — the studio is opening soon"
      items={[
        {
          tag: "Adventure",
          title: "The door that was not there yesterday",
          text: "You find a new door at school. Where does it lead?",
        },
        {
          tag: "Real life",
          title: "A time I was brave",
          text: "Share a true moment when you did something that scared you.",
        },
        {
          tag: "Imagination",
          title: "If animals ran the city",
          text: "Describe one day in a town where animals are in charge.",
        },
        {
          tag: "Future",
          title: "A letter from the year 2075",
          text: "Tell today's kids what the world looks like fifty years on.",
        },
      ]}
    />
  );
}
