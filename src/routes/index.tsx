import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Award,
  BookOpen,
  Brain,
  ChartNoAxesCombined,
  Check,
  Mic,
  ShieldCheck,
  Sparkles,
  Star,
  Swords,
  Trophy,
  UserRoundPlus,
  UsersRound,
  type LucideIcon,
} from "lucide-react";

import hero from "@/assets/hero-kids.webp.asset.json";
import { PageShell } from "@/components/PageShell";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";

// The home route ships no og:image, so serve-time hosting can inject the
// project's social preview (explicit og:image or latest screenshot).
export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "KidPodium — Where Young Voices Take the Stage" },
      {
        name: "description",
        content:
          "Debate, storytelling and AI-powered speech coaching that help kids aged 9–18 think clearly and speak with confidence. Free to join.",
      },
      { property: "og:title", content: "KidPodium — Where Young Voices Take the Stage" },
      {
        property: "og:description",
        content: "Debate, storytelling and AI-powered speech coaching for kids aged 9–18.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

// Sample figures until real ones are provided.
const MILESTONES = [
  { value: "10,000+", label: "Young speakers" },
  { value: "2,500+", label: "Debates hosted" },
  { value: "120+", label: "Schools taking part" },
  { value: "4.8/5", label: "Parent rating" },
];

const STEPS: { icon: LucideIcon; title: string; text: string }[] = [
  { icon: UserRoundPlus, title: "Create your profile", text: "Tell us your age group and class." },
  { icon: Swords, title: "Pick an activity", text: "Debate, tell a story or practise a speech." },
  { icon: Mic, title: "Take the stage", text: "Speak up and get friendly feedback." },
  { icon: Trophy, title: "Earn rewards", text: "Collect badges as your skills grow." },
];

const ACTIVITIES = [
  {
    to: "/debates",
    icon: Swords,
    title: "Debate Arena",
    text: "Pick a side, build your case and debate kids your own age.",
    cta: "Browse debates",
  },
  {
    to: "/storytelling",
    icon: BookOpen,
    title: "Storytelling Studio",
    text: "Turn big ideas into stories people remember.",
    cta: "Open the studio",
  },
  {
    to: "/speech-coach",
    icon: Sparkles,
    title: "AI Speech Coach",
    text: "Practise any time and get tips on pace, clarity and confidence.",
    cta: "Meet the coach",
  },
] as const;

const BENEFITS: { icon: LucideIcon; title: string; text: string }[] = [
  { icon: Brain, title: "Critical thinking", text: "Learn to weigh evidence and see both sides." },
  { icon: Mic, title: "Confidence", text: "Speak up without the butterflies." },
  {
    icon: ChartNoAxesCombined,
    title: "Measurable progress",
    text: "Watch skills improve round by round.",
  },
  { icon: Award, title: "Recognition", text: "Badges and rewards for real effort." },
  { icon: ShieldCheck, title: "Safety first", text: "Private profiles and parent controls." },
  { icon: UsersRound, title: "Community learning", text: "Grow alongside kids your own age." },
];

// Sample testimonials until real ones are provided.
const TESTIMONIALS = [
  {
    quote: "My daughter used to whisper in class. Now she volunteers to present first.",
    name: "Priya S.",
    role: "Parent",
  },
  {
    quote: "Debating taught me that changing my mind isn't losing — it's learning.",
    name: "Arjun, 13",
    role: "Student",
  },
  {
    quote: "It gives every student a turn to speak, not just the loudest ones.",
    name: "Ms. Fernandes",
    role: "Teacher",
  },
];

function Index() {
  const { user, profile, profileLoading } = useAuth();
  const needsProfile = !!user && !profileLoading && !profile;

  const primaryCta = !user ? (
    <Link to="/auth" search={{ mode: "signup" }}>
      Get Started Free
    </Link>
  ) : needsProfile ? (
    <Link to="/profile-setup">Finish your profile</Link>
  ) : (
    <Link to="/speech-coach">Start practising</Link>
  );

  return (
    <PageShell>
      <section className="bg-soft-gradient">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-12 lg:grid-cols-2 lg:py-20">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full bg-card px-4 py-1.5 text-sm font-bold text-primary shadow-xs">
              <Star className="size-4 fill-sun text-sun" />
              {profile ? `Welcome back, ${profile.full_name}!` : "For speakers aged 9 to 18"}
            </p>
            <h1 className="mt-5 text-4xl leading-tight font-semibold text-balance sm:text-5xl lg:text-6xl">
              Where Young Voices <span className="text-brand-gradient">Take the Stage</span>
            </h1>
            <p className="mt-5 max-w-xl text-lg text-muted-foreground">
              KidPodium helps kids think clearly and speak with confidence through friendly debates,
              storytelling and AI-powered speech coaching.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild variant="hero" size="xl">
                {primaryCta}
              </Button>
              <Button asChild variant="outline" size="xl">
                <Link to="/debates">Browse Debates</Link>
              </Button>
            </div>
            <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm font-bold text-muted-foreground">
              <li className="flex items-center gap-2">
                <Check className="size-4 text-primary" /> Free to join
              </li>
              <li className="flex items-center gap-2">
                <Check className="size-4 text-primary" /> Parent controls included
              </li>
            </ul>
          </div>
          <img
            src={hero.url}
            alt="Three kids taking turns speaking at a podium on a stage"
            width={1100}
            height={1005}
            fetchPriority="high"
            className="mx-auto w-full max-w-lg mix-blend-multiply"
          />
        </div>
      </section>

      <section aria-label="Community milestones" className="mx-auto max-w-6xl px-4">
        <dl className="-mt-6 grid grid-cols-2 gap-4 rounded-3xl border bg-card p-6 shadow-soft lg:grid-cols-4">
          {MILESTONES.map((item) => (
            <div key={item.label} className="flex flex-col-reverse text-center">
              <dt className="text-sm font-bold text-muted-foreground">{item.label}</dt>
              <dd className="font-display text-3xl font-semibold text-brand-gradient">
                {item.value}
              </dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16">
        <SectionHeading eyebrow="How it works" title="Four steps to the spotlight" />
        <ol className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((step, index) => (
            <li key={step.title} className="rounded-3xl bg-muted p-6">
              <div className="flex items-center gap-3">
                <span className="flex size-10 items-center justify-center rounded-full bg-brand-gradient font-display text-lg font-semibold text-primary-foreground">
                  {index + 1}
                </span>
                <step.icon className="size-6 text-primary" />
              </div>
              <h3 className="mt-4 text-lg font-semibold">{step.title}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{step.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="bg-soft-gradient">
        <div className="mx-auto max-w-6xl px-4 py-16">
          <SectionHeading eyebrow="Activities" title="Three ways to find your voice" />
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {ACTIVITIES.map((activity) => (
              <Link
                key={activity.to}
                to={activity.to}
                className="group flex flex-col rounded-3xl border bg-card p-7 transition-shadow hover:shadow-soft focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
              >
                <span className="flex size-14 items-center justify-center rounded-2xl bg-brand-gradient text-primary-foreground">
                  <activity.icon className="size-7" />
                </span>
                <h3 className="mt-5 text-2xl font-semibold">{activity.title}</h3>
                <p className="mt-2 flex-1 text-muted-foreground">{activity.text}</p>
                <span className="mt-5 font-bold text-primary group-hover:underline">
                  {activity.cta} →
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16">
        <SectionHeading eyebrow="Why KidPodium" title="Skills that last a lifetime" />
        <div className="mt-10 grid gap-x-8 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
          {BENEFITS.map((benefit) => (
            <div key={benefit.title} className="grid grid-cols-[auto_minmax(0,1fr)] gap-4">
              <span className="flex size-12 items-center justify-center rounded-2xl bg-secondary text-secondary-foreground">
                <benefit.icon className="size-6" />
              </span>
              <div>
                <h3 className="text-lg font-semibold">{benefit.title}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{benefit.text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-muted">
        <div className="mx-auto max-w-6xl px-4 py-16">
          <SectionHeading eyebrow="Loved by families" title="What people are saying" />
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {TESTIMONIALS.map((item) => (
              <figure key={item.name} className="flex flex-col rounded-3xl bg-card p-6">
                <blockquote className="flex-1 text-lg">“{item.quote}”</blockquote>
                <figcaption className="mt-5 text-sm">
                  <span className="font-bold">{item.name}</span>
                  <span className="text-muted-foreground"> · {item.role}</span>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16">
        <div className="rounded-[2rem] bg-brand-gradient px-6 py-12 text-center text-primary-foreground shadow-soft">
          <h2 className="font-display text-3xl font-semibold text-balance sm:text-4xl">
            Ready to take the stage?
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-primary-foreground/90">
            Join free in a couple of minutes. Parent controls are included from day one.
          </p>
          <Button
            asChild
            size="xl"
            variant="secondary"
            className="mt-7 bg-card text-primary hover:bg-card/90"
          >
            {primaryCta}
          </Button>
        </div>
      </section>
    </PageShell>
  );
}

function SectionHeading({ eyebrow, title }: { eyebrow: string; title: string }) {
  return (
    <div className="text-center">
      <p className="text-sm font-extrabold tracking-wide text-primary uppercase">{eyebrow}</p>
      <h2 className="mt-2 text-3xl font-semibold text-balance sm:text-4xl">{title}</h2>
    </div>
  );
}
