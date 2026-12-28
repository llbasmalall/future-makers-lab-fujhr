import { describe, expect, it } from "vitest";
import { validateBuild } from "@/lib/visitor-builds";
const photo = { type: "image/jpeg", size: 1024 };
describe("visitor LEGO photo submission", () => {
  it("accepts a titled photo with public display consent", () => { expect(validateBuild("قلعة المستقبل", photo, true)).toBeNull(); });
  it("requires the visitor's consent before sharing", () => { expect(validateBuild("قلعة المستقبل", photo, false)).not.toBeNull(); });
  it("requires a photo and a title", () => { expect(validateBuild("قلعة المستقبل", null, true)).not.toBeNull(); expect(validateBuild("", photo, true)).not.toBeNull(); });
  it("rejects unsupported or oversized uploads", () => { expect(validateBuild("قلعة", { type: "image/svg+xml", size: 30 }, true)).not.toBeNull(); expect(validateBuild("قلعة", { ...photo, size: 5 * 1024 * 1024 + 1 }, true)).not.toBeNull(); });
});
