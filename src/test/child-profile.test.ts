import { describe, expect, it } from "vitest";

import { assertChildDetailsUnchanged, childProfileSchema } from "@/lib/child-profile";

const details = {
  full_name: "Synthetic Example",
  date_of_birth: `${new Date().getFullYear() - 10}-01-01`,
  gender: "girl" as const,
  state: "West Bengal",
  city: "Kolkata",
};

describe("parent-created child details", () => {
  it("accepts a complete child with an Indian state and city", () => {
    expect(childProfileSchema.safeParse(details).success).toBe(true);
  });
  it("rejects a city outside the selected state", () => {
    expect(childProfileSchema.safeParse({ ...details, city: "Mumbai" }).success).toBe(false);
  });
  it.each([
    ["full_name", "Changed Name"],
    ["date_of_birth", `${new Date().getFullYear() - 11}-01-01`],
    ["gender", "boy"],
    ["state", "Maharashtra"],
    ["city", "Howrah"],
  ])("rejects changes to saved %s", (field, value) => {
    expect(() => assertChildDetailsUnchanged(details, { ...details, [field]: value })).toThrow("Child details cannot be changed once saved.");
  });
  it("allows comparing unchanged details", () => {
    expect(() => assertChildDetailsUnchanged(details, { ...details })).not.toThrow();
  });
});