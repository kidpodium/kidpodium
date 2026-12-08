import type { LucideIcon } from "lucide-react";

import { PageShell } from "@/components/PageShell";

type Item = { title: string; text: string; tag?: string | undefined };

/** Shared layout for the activity and information pages. */
export function ContentPage({
  icon: Icon,
  eyebrow,
  title,
  intro,
  note,
  items,
  children,
}: {
  icon: LucideIcon;
  eyebrow: string;
  title: string;
  intro: string;
  note?: string | undefined;
  items: Item[];
  /** Extra content shown between the intro and the list. */
  children?: React.ReactNode;
}) {
  return (
    <PageShell>
      <section className="bg-soft-gradient">
        <div className="mx-auto max-w-4xl px-4 py-14 text-center">
          <span className="mx-auto flex size-16 items-center justify-center rounded-3xl bg-brand-gradient text-primary-foreground shadow-soft">
            <Icon className="size-8" />
          </span>
          <p className="mt-5 text-sm font-extrabold tracking-wide text-primary uppercase">
            {eyebrow}
          </p>
          <h1 className="mt-2 text-4xl font-semibold text-balance sm:text-5xl">{title}</h1>
          <p className="mx-auto mt-4 max-w-2xl text-lg text-muted-foreground">{intro}</p>
          {note ? (
            <p className="mx-auto mt-6 inline-block rounded-full bg-sun px-4 py-1.5 text-sm font-bold text-sun-foreground">
              {note}
            </p>
          ) : null}
        </div>
      </section>
      {children}
      <section className="mx-auto grid max-w-4xl gap-4 px-4 py-12 sm:grid-cols-2">
        {items.map((item) => (
          <article key={item.title} className="rounded-3xl border bg-card p-6">
            {item.tag ? (
              <span className="mb-3 inline-block rounded-full bg-accent px-3 py-1 text-xs font-bold text-accent-foreground">
                {item.tag}
              </span>
            ) : null}
            <h2 className="text-xl font-semibold">{item.title}</h2>
            <p className="mt-2 text-muted-foreground">{item.text}</p>
          </article>
        ))}
      </section>
    </PageShell>
  );
}
