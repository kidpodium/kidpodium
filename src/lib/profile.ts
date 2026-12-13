import { z } from "zod";

import { citiesOf } from "@/lib/india-locations";

export const AGE_GROUPS = [
  { value: "9-12", label: "9–12 years" },
  { value: "12-15", label: "12–15 years" },
  { value: "15-18", label: "15–18 years" },
] as const;

export type AgeGroup = (typeof AGE_GROUPS)[number]["value"];

export const MIN_AGE = 9;
export const MAX_AGE = 18;

export const GENDERS = [
  { value: "girl", label: "Girl" },
  { value: "boy", label: "Boy" },
  { value: "other", label: "Other" },
  { value: "prefer_not_to_say", label: "Prefer not to say" },
] as const;

/** Reads a YYYY-MM-DD date of birth; null when it is not a real calendar date. */
function parseDob(dob: string): { y: number; m: number; d: number } | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dob);
  if (!match) return null;
  const [y, m, d] = [Number(match[1]), Number(match[2]), Number(match[3])];
  const date = new Date(y, m - 1, d);
  if (date.getFullYear() !== y || date.getMonth() !== m - 1 || date.getDate() !== d) return null;
  return { y, m, d };
}

/** Completed years of age on `today`; null when the date of birth is not valid. */
export function ageFromDob(dob: string, today: Date = new Date()): number | null {
  const parts = parseDob(dob);
  if (!parts) return null;
  let age = today.getFullYear() - parts.y;
  const beforeBirthday =
    today.getMonth() + 1 < parts.m ||
    (today.getMonth() + 1 === parts.m && today.getDate() < parts.d);
  if (beforeBirthday) age -= 1;
  return age;
}

/** Ages 9–11 are "9-12", 12–14 are "12-15" and 15–18 are "15-18"; null outside 9–18. */
export function ageGroupFromDob(
  dob: string | null | undefined,
  today: Date = new Date(),
): AgeGroup | null {
  if (!dob) return null;
  const age = ageFromDob(dob, today);
  if (age === null || age < MIN_AGE || age > MAX_AGE) return null;
  if (age < 12) return "9-12";
  if (age < 15) return "12-15";
  return "15-18";
}

/** The only detail a child may still change after the profile is created. */
const editableFields = {
  date_of_birth: z
    .string()
    .min(1, "Please pick your date of birth")
    .refine((dob) => ageGroupFromDob(dob) !== null, "KidPodium is for ages 9 to 18"),
};

function checkCity(value: { state: string; city: string }, ctx: z.RefinementCtx) {
  if (citiesOf(value.state).length === 0) {
    ctx.addIssue({ code: "custom", path: ["state"], message: "Pick your state" });
  } else if (!citiesOf(value.state).includes(value.city)) {
    ctx.addIssue({ code: "custom", path: ["city"], message: "Pick your city" });
  }
}

export const profileUpdateSchema = z.object(editableFields);

/** Name, gender, state and city are set once, when the profile is created. */
export const profileSchema = z
  .object({
    full_name: z.string().trim().min(1, "Please tell us your name").max(80, "Name is too long"),
    gender: z.enum(["girl", "boy", "other", "prefer_not_to_say"], { message: "Pick an option" }),
    state: z.string().min(1, "Pick your state"),
    city: z.string().min(1, "Pick your city"),
    ...editableFields,
  })
  .superRefine(checkCity);

export type ProfileInput = z.infer<typeof profileSchema>;

export const passwordSchema = z
  .string()
  .min(8, "Use at least 8 characters")
  .max(72, "Password is too long");
