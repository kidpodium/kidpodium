import { createFileRoute } from "@tanstack/react-router";
import { HeartHandshake } from "lucide-react";

import { ContentPage } from "@/components/ContentPage";

const title = "Parent resources | KidPodium";
const description =
  "Simple guides to help you support your child as they learn to speak up, listen well and disagree kindly.";

export const Route = createFileRoute("/parents")({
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
      icon={HeartHandshake}
      eyebrow="For parents"
      title="Parent resources"
      intro={description}

      items={[
        {
          title: "Getting started together",
          text: "Sit with your child for the first session, set up their profile and pick a first topic.",
        },
        {
          title: "Cheering without pressure",
          text: "Praise effort and curiosity over winning. Ask what they learned from the other side.",
        },
        {
          title: "Practising at home",
          text: "Try a two-minute dinner-table debate once a week on a light-hearted topic.",
        },
        {
          title: "Parent controls",
          text: "Parents stay in charge of how and when their child takes part.",
        },
      ]}
    />
  );
}
