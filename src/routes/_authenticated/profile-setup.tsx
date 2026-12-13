import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { format, subDays, subYears } from "date-fns";
import { CalendarIcon, Lock } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";

import { LogoMark } from "@/components/Logo";
import { PageShell } from "@/components/PageShell";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { profileOptions } from "@/hooks/use-auth";
import { supabase } from "@/integrations/supabase/client";
import { INDIA_STATES, citiesOf } from "@/lib/india-locations";
import {
  AGE_GROUPS,
  GENDERS,
  MAX_AGE,
  MIN_AGE,
  ageGroupFromDob,
  profileSchema,
  profileUpdateSchema,
} from "@/lib/profile";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/profile-setup")({
  head: () => ({
    meta: [
      { title: "Your profile | KidPodium" },
      { name: "description", content: "Set up your KidPodium profile." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: ProfileSetup,
});

type FieldKey = "full_name" | "gender" | "date_of_birth" | "state" | "city";
type Errors = Partial<Record<FieldKey, string>>;

function toDate(dob: string): Date | undefined {
  const [y, m, d] = dob.split("-").map(Number);
  return y && m && d ? new Date(y, m - 1, d) : undefined;
}

function ProfileSetup() {
  const { user } = Route.useRouteContext();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { data: existing, isPending } = useQuery(profileOptions(user.id));
  const locked = !!existing;

  const [form, setForm] = useState<Record<FieldKey, string>>({
    full_name: "",
    gender: "",
    date_of_birth: "",
    state: "",
    city: "",
  });
  const [errors, setErrors] = useState<Errors>({});
  const [dobOpen, setDobOpen] = useState(false);

  useEffect(() => {
    if (!existing) return;
    setForm({
      full_name: existing.full_name,
      gender: existing.gender,
      date_of_birth: existing.date_of_birth ?? "",
      state: existing.state ?? "",
      city: existing.city ?? "",
    });
  }, [existing]);

  const save = useMutation({
    mutationFn: async () => {
      if (locked) {
        // Name, gender, state and city are fixed: only the date of birth is sent.
        const changes = profileUpdateSchema.parse(form);
        const { error } = await supabase.from("profiles").update(changes).eq("id", user.id);
        if (error) throw error;
      } else {
        const profile = profileSchema.parse(form);
        const { error } = await supabase.from("profiles").insert({ id: user.id, ...profile });
        if (error) throw error;
      }
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["profile", user.id] });
      toast.success(locked ? "Profile updated" : "You're all set — welcome to KidPodium!");
      await navigate({ to: "/" });
    },
    onError: () => toast.error("We couldn't save your profile. Please try again."),
  });

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    const parsed = (locked ? profileUpdateSchema : profileSchema).safeParse(form);
    if (!parsed.success) {
      const next: Errors = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0] as FieldKey | undefined;
        if (key && !next[key]) next[key] = issue.message;
      }
      setErrors(next);
      return;
    }
    setErrors({});
    save.mutate();
  }

  const set = (key: FieldKey) => (value: string) => {
    setForm((prev) => ({ ...prev, [key]: value, ...(key === "state" ? { city: "" } : {}) }));
    setErrors(({ [key]: _cleared, ...rest }) => rest);
  };

  const today = new Date();
  const latestDob = subYears(today, MIN_AGE);
  const earliestDob = subDays(subYears(today, MAX_AGE + 1), -1);
  const dob = toDate(form.date_of_birth);
  const ageGroup = ageGroupFromDob(form.date_of_birth);
  const ageGroupLabel = AGE_GROUPS.find((group) => group.value === ageGroup)?.label;
  const cities = citiesOf(form.state);
  const genderLabel = GENDERS.find((g) => g.value === form.gender)?.label ?? "";

  return (
    <PageShell>
      <div className="flex-1 bg-soft-gradient px-4 py-10">
        <form
          onSubmit={onSubmit}
          noValidate
          className="mx-auto max-w-xl space-y-6 rounded-3xl border bg-card p-6 shadow-soft sm:p-8"
        >
          <div className="flex items-center gap-3">
            <LogoMark className="size-12 shrink-0" />
            <div className="min-w-0">
              <h1 className="text-2xl font-semibold">
                {locked ? "Your profile" : "Set up your profile"}
              </h1>
              <p className="text-sm text-muted-foreground">
                {locked
                  ? "Here are your KidPodium details."
                  : "Tell us a little about you so we can find the right stage."}
              </p>
            </div>
          </div>

          {locked ? (
            <section
              aria-label="Your details"
              className="rounded-2xl bg-brand-gradient p-5 text-primary-foreground sm:p-6"
            >
              <p className="text-sm font-bold opacity-90">Name</p>
              <p
                className="font-display text-3xl font-semibold break-words"
                data-testid="locked-name"
              >
                {form.full_name}
              </p>
              <dl className="mt-4 grid gap-3 sm:grid-cols-3">
                {[
                  { label: "Gender", value: genderLabel },
                  { label: "State", value: form.state },
                  { label: "City", value: form.city },
                ].map((item) => (
                  <div key={item.label} className="min-w-0 rounded-xl bg-background/15 px-3 py-2">
                    <dt className="text-xs font-bold opacity-90">{item.label}</dt>
                    <dd className="text-lg font-extrabold break-words">{item.value || "—"}</dd>
                  </div>
                ))}
              </dl>
              <p className="mt-4 flex items-center gap-1.5 text-sm opacity-90">
                <Lock className="size-4 shrink-0" aria-hidden />
                Name, gender, state and city cannot be changed.
              </p>
            </section>
          ) : (
            <div className="space-y-3">
              <div className="grid gap-6 sm:grid-cols-2">
                <Field label="Name *" htmlFor="full_name" error={errors.full_name}>
                  <Input
                    id="full_name"
                    className="h-11"
                    autoComplete="name"
                    maxLength={80}
                    value={form.full_name}
                    onChange={(e) => set("full_name")(e.target.value)}
                  />
                </Field>
                <Field label="Gender *" htmlFor="gender" error={errors.gender}>
                  <Select value={form.gender} onValueChange={set("gender")}>
                    <SelectTrigger id="gender" className="h-11 w-full">
                      <SelectValue placeholder="Choose one" />
                    </SelectTrigger>
                    <SelectContent>
                      {GENDERS.map((g) => (
                        <SelectItem key={g.value} value={g.value}>
                          {g.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </Field>
              </div>
            </div>
          )}

          <Field label="Date of birth" htmlFor="date_of_birth" error={errors.date_of_birth}>
            <Popover open={dobOpen} onOpenChange={setDobOpen}>
              <PopoverTrigger asChild>
                <Button
                  id="date_of_birth"
                  type="button"
                  variant="outline"
                  className={cn(
                    "h-11 w-full justify-start text-left font-normal",
                    !dob && "text-muted-foreground",
                  )}
                >
                  <CalendarIcon />
                  {dob ? format(dob, "d MMMM yyyy") : <span>Pick your date of birth</span>}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="single"
                  captionLayout="dropdown"
                  selected={dob}
                  defaultMonth={dob ?? latestDob}
                  startMonth={earliestDob}
                  endMonth={latestDob}
                  disabled={{ before: earliestDob, after: latestDob }}
                  onSelect={(date) => {
                    if (!date) return;
                    set("date_of_birth")(format(date, "yyyy-MM-dd"));
                    setDobOpen(false);
                  }}
                  className="pointer-events-auto p-3"
                />
              </PopoverContent>
            </Popover>
            {ageGroupLabel ? (
              <p className="text-sm text-muted-foreground">
                Your age group: <span className="font-bold text-foreground">{ageGroupLabel}</span>
              </p>
            ) : null}
          </Field>

          {locked ? null : (
            <>
              <div className="grid gap-6 sm:grid-cols-2">
                <Field label="State *" htmlFor="state" error={errors.state}>
                  <Select value={form.state} onValueChange={set("state")}>
                    <SelectTrigger id="state" className="h-11 w-full">
                      <SelectValue placeholder="Choose your state" />
                    </SelectTrigger>
                    <SelectContent className="max-h-72">
                      {INDIA_STATES.map((state) => (
                        <SelectItem key={state} value={state}>
                          {state}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </Field>
                <Field label="City *" htmlFor="city" error={errors.city}>
                  <Select value={form.city} onValueChange={set("city")} disabled={!form.state}>
                    <SelectTrigger id="city" className="h-11 w-full">
                      <SelectValue
                        placeholder={form.state ? "Choose your city" : "Pick a state first"}
                      />
                    </SelectTrigger>
                    <SelectContent className="max-h-72">
                      {cities.map((city) => (
                        <SelectItem key={city} value={city}>
                          {city}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </Field>
              </div>
              <p className="text-sm text-muted-foreground">
                * Once added, your name, gender, state and city cannot be changed.
              </p>
            </>
          )}

          <Button
            type="submit"
            variant="hero"
            size="xl"
            className="w-full"
            disabled={save.isPending || isPending}
          >
            {save.isPending ? "Saving…" : locked ? "Save changes" : "Finish and go to homepage"}
          </Button>
        </form>
      </div>
    </PageShell>
  );
}

function Field({
  label,
  htmlFor,
  error,
  children,
}: {
  label: string;
  htmlFor: string;
  error: string | undefined;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-2">
      <Label htmlFor={htmlFor} className="font-bold">
        {label}
      </Label>
      {children}
      {error ? <p className="text-sm text-destructive">{error}</p> : null}
    </div>
  );
}
