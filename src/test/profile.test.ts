import { describe, expect, it } from "vitest";

import { AGE_GROUPS, profileSchema } from "@/lib/profile";

const valid = {
  full_name: "Asha",
  age_group: "9-12",
  class: "Class 6",
  location: "Kolkata",
  gender: "girl",
};

describe("profile rules", () => {
  it("offers exactly the three age groups 9-12, 12-15 and 15-18", () => {
    expect(AGE_GROUPS.map((g) => g.value)).toEqual(["9-12", "12-15", "15-18"]);
  });

  it("accepts a complete profile", () => {
    expect(profileSchema.safeParse(valid).success).toBe(true);
  });

  it("rejects an age group outside the three offered", () => {
    expect(profileSchema.safeParse({ ...valid, age_group: "6-9" }).success).toBe(false);
  });

  it.each(["full_name", "class", "location"])("requires %s", (field) => {
    expect(profileSchema.safeParse({ ...valid, [field]: "  " }).success).toBe(false);
  });
});
