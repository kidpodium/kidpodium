import { createFileRoute } from "@tanstack/react-router";
import { Mic } from "lucide-react";

import { ContentPage } from "@/components/ContentPage";

const title = "About KidPodium | KidPodium";
const description =
  "KidPodium is where young voices take the stage through debate, storytelling and speech coaching.";

export const Route = createFileRoute("/about")({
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
      icon={Mic}
      eyebrow="Company"
      title="About KidPodium"
      intro={description}

      items={[
        {
          title: "Our mission",
          text: "Help every child think clearly, speak confidently and listen with an open mind.",
        },
        {
          title: "Who it is for",
          text: "Students aged 9 to 18, with parents and teachers cheering them on.",
        },
        {
          title: "How it works",
          text: "Kids create a profile, choose an activity, practise and earn recognition as they grow.",
        },
        {
          title: "Free to join",
          text: "Joining KidPodium is free, and parent controls are included.",
        },
      ]}
    />
  );
}
