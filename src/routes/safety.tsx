import { createFileRoute } from "@tanstack/react-router";
import { ShieldCheck } from "lucide-react";

import { ContentPage } from "@/components/ContentPage";

const title = "Safety | KidPodium";
const description =
  "KidPodium is built for children first. Here is how we keep the stage a kind and safe place.";

export const Route = createFileRoute("/safety")({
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
      icon={ShieldCheck}
      eyebrow="Safety"
      title="A safe stage for every child"
      intro={description}

      items={[
        {
          title: "Private profiles",
          text: "A child's profile details can only be seen by that child's own account.",
        },
        {
          title: "Age-matched groups",
          text: "Kids take part with others in their own age group: 9–12, 12–15 or 15–18 years.",
        },
        {
          title: "Kind by design",
          text: "Debates are about ideas, never about people. Respect is part of every activity.",
        },
        {
          title: "Parents in the loop",
          text: "Parent controls are included, so grown-ups can guide their child's experience.",
        },
      ]}
    />
  );
}
