import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, redirect } from "@tanstack/react-router";
import { UsersRound } from "lucide-react";

import { PageShell } from "@/components/PageShell";
import { parentAccountOptions } from "@/lib/parent-accounts";

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => ({ meta: [
    { title: "Parent dashboard | KidPodium" },
    { name: "description", content: "Manage your children and follow their KidPodium activities." },
    { property: "og:title", content: "Parent dashboard | KidPodium" },
    { property: "og:description", content: "Your private KidPodium family dashboard." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
    { name: "robots", content: "noindex" },
  ] }),
  beforeLoad: async ({ context }) => {
    if (context.user.user_metadata["password_set"] !== true) throw redirect({ to: "/auth" });
    const parent = await context.queryClient.ensureQueryData(parentAccountOptions(context.user.id));
    if (!parent) throw redirect({ to: "/auth" });
  },
  loader: ({ context }) => context.queryClient.ensureQueryData(parentAccountOptions(context.user.id)),
  errorComponent: () => <PageShell><p role="alert" className="mx-auto max-w-xl px-4 py-16">We couldn't load your parent dashboard. Please refresh and try again.</p></PageShell>,
  notFoundComponent: () => <PageShell><p className="px-4 py-16">Parent dashboard not found.</p></PageShell>,
  component: ParentDashboard,
});

function ParentDashboard() {
  const { user } = Route.useRouteContext();
  const { data: parent } = useSuspenseQuery(parentAccountOptions(user.id));
  return <PageShell>
    <main className="flex-1 bg-soft-gradient px-4 py-10">
      <div className="mx-auto max-w-5xl space-y-8">
        <section className="rounded-3xl bg-brand-gradient p-8 text-primary-foreground">
          <p className="text-sm font-bold">Parent dashboard</p>
          <h1 className="mt-2 font-display text-3xl font-semibold">Welcome, {parent?.full_name}</h1>
          <p className="mt-3">A safe place to manage your family’s KidPodium journey.</p>
        </section>
        <section className="rounded-3xl border bg-card p-8 shadow-soft">
          <UsersRound className="size-10 text-primary" aria-hidden />
          <h2 className="mt-4 font-display text-2xl font-semibold">Your children</h2>
          <p className="mt-3 text-muted-foreground">Child account creation and activity tracking are being prepared. They are not available yet.</p>
        </section>
      </div>
    </main>
  </PageShell>;
}