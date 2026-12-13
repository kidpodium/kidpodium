import { describe, expect, it } from "vitest";

import { DEBATES, debatesForAgeGroup } from "@/lib/debates";
import { INDIA_STATES, citiesOf } from "@/lib/india-locations";
import { ageGroupFromDob, profileSchema, profileUpdateSchema } from "@/lib/profile";

const today = new Date(2026, 11, 8); // 8 Dec 2026

function dobForAge(age: number) {
  return `${new Date().getFullYear() - age}-01-01`;
}

const valid = {
  full_name: "Asha",
  gender: "girl",
  date_of_birth: dobForAge(10),
  state: "West Bengal",
  city: "Kolkata",
};

describe("age group from date of birth", () => {
  it.each([
    ["2017-12-08", "9-12"], // turns 9 today
    ["2015-01-01", "9-12"], // 11
    ["2014-12-08", "12-15"], // turns 12 today
    ["2012-06-01", "12-15"], // 14
    ["2011-12-08", "15-18"], // turns 15 today
    ["2008-01-01", "15-18"], // 18
  ])("puts a child born %s in %s", (dob, group) => {
    expect(ageGroupFromDob(dob, today)).toBe(group);
  });

  it.each(["2017-12-09", "2007-12-08", "", "2015-02-30"])("has no group for %s", (dob) => {
    expect(ageGroupFromDob(dob, today)).toBeNull();
  });
});

describe("profile rules", () => {
  it("accepts a complete profile", () => {
    expect(profileSchema.safeParse(valid).success).toBe(true);
  });

  it("does not ask for a class", () => {
    expect(Object.keys(profileSchema.parse(valid))).not.toContain("class");
  });

  it.each([dobForAge(7), dobForAge(20), ""])("rejects date of birth %s", (date_of_birth) => {
    expect(profileSchema.safeParse({ ...valid, date_of_birth }).success).toBe(false);
  });

  it("requires a name", () => {
    expect(profileSchema.safeParse({ ...valid, full_name: "  " }).success).toBe(false);
  });

  it("rejects a city that is not in the chosen state", () => {
    expect(profileSchema.safeParse({ ...valid, city: "Mumbai" }).success).toBe(false);
  });

  it("offers every Indian state and union territory, each with cities", () => {
    expect(INDIA_STATES).toHaveLength(36);
    for (const state of INDIA_STATES) expect(citiesOf(state).length).toBeGreaterThan(0);
  });

  it("never lets name, gender, state or city through when an existing profile is edited", () => {
    const edited = profileUpdateSchema.parse({
      ...valid,
      full_name: "Other",
      gender: "boy",
      state: "Maharashtra",
      city: "Mumbai",
    });
    expect(Object.keys(edited)).toEqual(["date_of_birth"]);
  });
});

describe("debates by age group", () => {
  it("shows a child only the debates for their age group", () => {
    const shown = debatesForAgeGroup("12-15");
    expect(shown.length).toBeGreaterThan(0);
    expect(shown.every((debate) => debate.ageGroup === "12-15")).toBe(true);
    expect(shown).toHaveLength(DEBATES.filter((d) => d.ageGroup === "12-15").length);
  });

  it("shows nothing when the age group is unknown", () => {
    expect(debatesForAgeGroup(null)).toEqual([]);
  });
});
