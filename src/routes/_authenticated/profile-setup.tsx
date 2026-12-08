import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";

import { LogoMark } from "@/components/Logo";
import { PageShell } from "@/components/PageShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { profileOptions } from "@/hooks/use-auth";
import { supabase } from "@/integrations/supabase/client";
import { AGE_GROUPS, GENDERS, profileSchema } from "@/lib/profile";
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

type Errors = Partial<Record<"full_name" | "age_group" | "class" | "location" | "gender", string>>;

function ProfileSetup() {
  const { user } = Route.useRouteContext();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { data: existing, isPending } = useQuery(profileOptions(user.id));

  const [form, setForm] = useState({
    full_name: "",
    age_group: "",
    class: "",
    location: "",
    gender: "",
  });
  const [errors, setErrors] = useState<Errors>({});

  useEffect(() => {
    if (!existing) return;
    setForm({
      full_name: existing.full_name,
      age_group: existing.age_group,
      class: existing.class,
      location: existing.location,
      gender: existing.gender,
    });
  }, [existing]);

  const save = useMutation({
    mutationFn: async (input: ReturnType<typeof profileSchema.parse>) => {
      const { error } = await supabase.from("profiles").upsert({ id: user.id, ...input });
      if (error) throw error;
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["profile", user.id] });
      toast.success(existing ? "Profile updated" : "You're all set — welcome to KidPodium!");
      await navigate({ to: "/" });
    },
    onError: () => toast.error("We couldn't save your profile. Please try again."),
  });

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    const parsed = profileSchema.safeParse(form);
    if (!parsed.success) {
      const next: Errors = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0] as keyof Errors | undefined;
        if (key && !next[key]) next[key] = issue.message;
      }
      setErrors(next);
      return;
    }
    setErrors({});
    save.mutate(parsed.data);
  }

  const set = (key: keyof typeof form) => (value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors(({ [key]: _cleared, ...rest }) => rest);
  };

  return (
    <PageShell>
      <div className="flex-1 bg-soft-gradient px-4 py-10">
        <form
          onSubmit={onSubmit}
          noValidate
          className="mx-auto max-w-xl space-y-6 rounded-3xl border bg-card p-6 shadow-soft sm:p-8"
        >
          <div className="flex items-center gap-3">
            <LogoMark className="size-12" />
            <div>
              <h1 className="text-2xl font-semibold">
                {existing ? "Your profile" : "Set up your profile"}
              </h1>
              <p className="text-sm text-muted-foreground">
                {existing
                  ? "Keep your details up to date."
                  : "Tell us a little about you so we can find the right stage."}
              </p>
            </div>
          </div>

          <Field label="Name" htmlFor="full_name" error={errors.full_name}>
            <Input
              id="full_name"
              className="h-11"
              autoComplete="name"
              maxLength={80}
              value={form.full_name}
              onChange={(e) => set("full_name")(e.target.value)}
            />
          </Field>

          <fieldset className="space-y-2">
            <legend className="text-sm font-bold">Age group</legend>
            <div className="grid gap-2 sm:grid-cols-3">
              {AGE_GROUPS.map((group) => (
                <label
                  key={group.value}
                  className={cn(
                    "flex h-12 cursor-pointer items-center justify-center rounded-2xl border-2 text-sm font-bold transition-colors has-focus-visible:ring-2 has-focus-visible:ring-ring",
                    form.age_group === group.value
                      ? "border-primary bg-secondary text-secondary-foreground"
                      : "border-border hover:bg-muted",
                  )}
                >
                  <input
                    type="radio"
                    name="age_group"
                    className="sr-only"
                    value={group.value}
                    checked={form.age_group === group.value}
                    onChange={() => set("age_group")(group.value)}
                  />
                  {group.label}
                </label>
              ))}
            </div>
            {errors.age_group ? (
              <p className="text-sm text-destructive">{errors.age_group}</p>
            ) : null}
          </fieldset>

          <div className="grid gap-6 sm:grid-cols-2">
            <Field label="Class" htmlFor="class" error={errors.class}>
              <Input
                id="class"
                className="h-11"
                placeholder="e.g. Class 7"
                maxLength={40}
                value={form.class}
                onChange={(e) => set("class")(e.target.value)}
              />
            </Field>
            <Field label="Location" htmlFor="location" error={errors.location}>
              <Input
                id="location"
                className="h-11"
                placeholder="City or town"
                autoComplete="address-level2"
                maxLength={80}
                value={form.location}
                onChange={(e) => set("location")(e.target.value)}
              />
            </Field>
          </div>

          <Field label="Gender" htmlFor="gender" error={errors.gender}>
            <Select value={form.gender} onValueChange={set("gender")}>
              <SelectTrigger id="gender" className="h-11">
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

          <Button
            type="submit"
            variant="hero"
            size="xl"
            className="w-full"
            disabled={save.isPending || isPending}
          >
            {save.isPending ? "Saving…" : existing ? "Save changes" : "Finish and go to homepage"}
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
