import { describe, expect, it } from "vitest";
import { usernameToEmail, validStars, validateVisit } from "@/lib/content";

describe("visitor registration", () => {
  it("needs only a name and a visit reason", () => {
    expect(validateVisit("سالم", "جولة تعريفية")).toBeNull();
  });
  it("rejects a missing name or reason", () => {
    expect(validateVisit(" ", "جولة تعريفية")).not.toBeNull();
    expect(validateVisit("سالم", "")).not.toBeNull();
  });
});

describe("rating", () => {
  it("accepts one to five whole stars only", () => {
    expect([1, 5].every(validStars)).toBe(true);
    expect([0, 6, 2.5].some(validStars)).toBe(false);
  });
});

describe("team username", () => {
  it("accepts LAB regardless of letter case", () => {
    expect(usernameToEmail("LAB")).toBe(usernameToEmail("lab"));
    expect(usernameToEmail("LAB")).not.toBeNull();
  });
  it("rejects spaces and symbols", () => {
    expect(usernameToEmail("lab team")).toBeNull();
  });
});
