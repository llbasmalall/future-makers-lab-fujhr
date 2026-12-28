import { describe, expect, it } from "vitest";
import { extractHtml, LIMITS, lockDownHtml, trimHistory, type AiMessage } from "@/lib/ai-tools";

describe("AI history", () => {
  it("keeps the newest messages and starts with the visitor", () => {
    const all: AiMessage[] = Array.from({ length: 31 }, (_, i) => ({
      role: i % 2 ? "assistant" : "user",
      content: String(i),
    }));
    const kept = trimHistory(all);
    expect(kept.length).toBeLessThanOrEqual(LIMITS.messages);
    expect(kept[0]?.role).toBe("user");
    expect(kept.at(-1)?.content).toBe("30");
  });
  it("drops old messages that would not fit", () => {
    const big = "x".repeat(LIMITS.total);
    expect(
      trimHistory([
        { role: "user", content: big },
        { role: "assistant", content: big },
        { role: "user", content: "a" },
      ]),
    ).toHaveLength(1);
  });
});

describe("generated app", () => {
  it("finds the page inside code fences and rejects a cut-off one", () => {
    expect(extractHtml("```html\n<!DOCTYPE html><html>x</html>\n```")).toBe(
      "<!DOCTYPE html><html>x</html>",
    );
    expect(extractHtml("<!doctype html><html><body>")).toBeNull();
  });
  it("puts the network lock before anything the page contains", () => {
    const out = lockDownHtml("<!DOCTYPE html><html><script>1</script></html>");
    expect(out.indexOf("Content-Security-Policy")).toBeLessThan(out.indexOf("<script>"));
  });
});
