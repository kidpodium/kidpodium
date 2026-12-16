import { useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { childProfileSchema, type ChildProfileInput } from "@/lib/child-profile";
import { INDIA_STATES, citiesOf } from "@/lib/india-locations";
import { GENDERS } from "@/lib/profile";

/** Collects details only; account creation and permissions belong to the server. */
export function ChildDetailsForm({
  onSubmit,
  pending = false,
}: {
  onSubmit: (details: ChildProfileInput) => void;
  pending?: boolean;
}) {
  const [form, setForm] = useState({ full_name: "", date_of_birth: "", gender: "", state: "", city: "" });
  const [error, setError] = useState<string | null>(null);
  function set(field: keyof typeof form, value: string) {
    setForm((previous) => ({ ...previous, [field]: value, ...(field === "state" ? { city: "" } : {}) }));
    setError(null);
  }
  function submit(event: FormEvent) {
    event.preventDefault();
    const parsed = childProfileSchema.safeParse(form);
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Please check your child's details.");
      return;
    }
    onSubmit(parsed.data);
  }
  return (
    <form onSubmit={submit} className="space-y-5">
      <div>
        <h2 className="font-display text-2xl font-semibold">Add your child</h2>
        <p className="mt-2 text-sm text-muted-foreground">Check every detail carefully. Name, date of birth, gender, state and city cannot be changed once saved.</p>
      </div>
      <div className="space-y-2">
        <Label htmlFor="child-name">Child's name</Label>
        <Input id="child-name" value={form.full_name} maxLength={80} onChange={(event) => set("full_name", event.target.value)} required disabled={pending} />
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="child-dob">Date of birth</Label>
          <Input id="child-dob" type="date" value={form.date_of_birth} onChange={(event) => set("date_of_birth", event.target.value)} required disabled={pending} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="child-gender">Gender</Label>
          <Select value={form.gender} onValueChange={(value) => set("gender", value)} disabled={pending}>
            <SelectTrigger id="child-gender" className="w-full"><SelectValue placeholder="Choose one" /></SelectTrigger>
            <SelectContent>{GENDERS.map((gender) => <SelectItem key={gender.value} value={gender.value}>{gender.label}</SelectItem>)}</SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="child-state">Indian state</Label>
          <Select value={form.state} onValueChange={(value) => set("state", value)} disabled={pending}>
            <SelectTrigger id="child-state" className="w-full"><SelectValue placeholder="Choose your state" /></SelectTrigger>
            <SelectContent>{INDIA_STATES.map((state) => <SelectItem key={state} value={state}>{state}</SelectItem>)}</SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="child-city">City</Label>
          <Select value={form.city} onValueChange={(value) => set("city", value)} disabled={pending || !form.state}>
            <SelectTrigger id="child-city" className="w-full"><SelectValue placeholder={form.state ? "Choose your city" : "Pick a state first"} /></SelectTrigger>
            <SelectContent>{citiesOf(form.state).map((city) => <SelectItem key={city} value={city}>{city}</SelectItem>)}</SelectContent>
          </Select>
        </div>
      </div>
      {error ? <p role="alert" className="text-sm text-destructive">{error}</p> : null}
      <Button type="submit" variant="hero" className="w-full" disabled={pending}>{pending ? "Creating child account…" : "Create child account"}</Button>
    </form>
  );
}