import { Link, createFileRoute } from "@tanstack/react-router";
import { Swords } from "lucide-react";

import { ContentPage } from "@/components/ContentPage";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import { DEBATES, debatesForAgeGroup } from "@/lib/debates";
import { AGE_GROUPS, ageGroupFromDob } from "@/lib/profile";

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

const labelOf = (value: string) => AGE_GROUPS.find((group) => group.value === value)?.label;

function Page() {
  const { user, profile, isLoading, profileLoading } = useAuth();
  const loading = isLoading || profileLoading;
  const ageGroup = ageGroupFromDob(profile?.date_of_birth);

  // Signed-in kids see only their own age group; visitors see the sample list.
  const debates = loading ? [] : user ? debatesForAgeGroup(ageGroup) : DEBATES;
  const note = loading
    ? undefined
    : user && ageGroup
      ? `Debates for your age group: ${labelOf(ageGroup)}`
      : "Sample topics — live rounds are opening soon";

  return (
    <ContentPage
      icon={Swords}
      eyebrow="Debate Arena"
      title="Browse debates"
      intro={description}
      note={note}
      items={debates.map((debate) => ({
        tag: labelOf(debate.ageGroup),
        title: debate.title,
        text: debate.text,
        link: { to: "/debates/$slug", params: { slug: debate.slug } },
        linkLabel: "Join this debate",
      }))}
    >
      {!loading && user && !ageGroup ? (
        <div className="mx-auto max-w-xl px-4 pt-12 text-center">
          <div className="rounded-3xl border bg-card p-6">
            <h2 className="text-xl font-semibold">
              {profile?.date_of_birth
                ? "No debates for your age right now"
                : "Add your date of birth to see your debates"}
            </h2>
            <p className="mt-2 text-muted-foreground">
              {profile?.date_of_birth
                ? "Debates are for speakers aged 9 to 18."
                : "We use it to show the debates made for your age group."}
            </p>
            {profile?.date_of_birth ? null : (
              <Button asChild variant="hero" size="lg" className="mt-4">
                <Link to="/profile-setup">
                  {profile ? "Update my profile" : "Finish my profile"}
                </Link>
              </Button>
            )}
          </div>
        </div>
      ) : null}
    </ContentPage>
  );
}
