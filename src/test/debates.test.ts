import { describe, expect, it } from "vitest";

import { DEBATES, MAX_RECORDING_SECONDS, canRecordNext, findDebate } from "@/lib/debates";

const turn = (user_id: string, minute: number) => ({
  user_id,
  created_at: new Date(Date.UTC(2026, 11, 8, 10, minute)).toISOString(),
});

describe("debate turns", () => {
  it("limits a recording to 5 minutes", () => {
    expect(MAX_RECORDING_SECONDS).toBe(300);
  });

  it("lets anyone record on a topic nobody has spoken on", () => {
    expect(canRecordNext([], "asha")).toBe(true);
  });

  it("blocks a second recording until another child records", () => {
    expect(canRecordNext([turn("asha", 1)], "asha")).toBe(false);
    expect(canRecordNext([turn("ravi", 2), turn("asha", 1)], "asha")).toBe(true);
  });

  it("blocks again after the child's own newest turn, whatever the list order", () => {
    expect(canRecordNext([turn("asha", 1), turn("ravi", 2), turn("asha", 3)], "asha")).toBe(false);
    expect(canRecordNext([turn("asha", 3), turn("ravi", 2)], "ravi")).toBe(true);
  });

  it("gives every topic its own page address", () => {
    const slugs = DEBATES.map((debate) => debate.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    expect(findDebate(slugs[0] ?? "")).toBe(DEBATES[0]);
    expect(findDebate("nope")).toBeUndefined();
  });
});
