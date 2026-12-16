import { profileSchema } from "@/lib/profile";

// Parent-created children use the existing age and Indian-location validation.
// Saved child details have no update payload: every collected field is fixed.
export const childProfileSchema = profileSchema;
export type ChildProfileInput = ReturnType<typeof childProfileSchema.parse>;

export function assertChildDetailsUnchanged(
  saved: ChildProfileInput,
  proposed: ChildProfileInput,
): void {
  const fields = ["full_name", "date_of_birth", "gender", "state", "city"] as const;
  if (fields.some((field) => saved[field] !== proposed[field])) {
    throw new Error("Child details cannot be changed once saved.");
  }
}