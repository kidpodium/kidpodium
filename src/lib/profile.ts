import { z } from "zod";

export const AGE_GROUPS = [
  { value: "9-12", label: "9–12 years" },
  { value: "12-15", label: "12–15 years" },
  { value: "15-18", label: "15–18 years" },
] as const;

export const GENDERS = [
  { value: "girl", label: "Girl" },
  { value: "boy", label: "Boy" },
  { value: "other", label: "Other" },
  { value: "prefer_not_to_say", label: "Prefer not to say" },
] as const;

export const profileSchema = z.object({
  full_name: z.string().trim().min(1, "Please tell us your name").max(80, "Name is too long"),
  age_group: z.enum(["9-12", "12-15", "15-18"], { message: "Pick your age group" }),
  class: z.string().trim().min(1, "Please add your class").max(40, "Class is too long"),
  location: z.string().trim().min(1, "Please add your city or town").max(80, "Too long"),
  gender: z.enum(["girl", "boy", "other", "prefer_not_to_say"], { message: "Pick an option" }),
});

export type ProfileInput = z.infer<typeof profileSchema>;

export const passwordSchema = z
  .string()
  .min(8, "Use at least 8 characters")
  .max(72, "Password is too long");
