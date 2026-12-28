import { beforeEach, describe, expect, it } from "vitest";
import { applyStamp, issuePassport, parsePassport, stampCount, STATIONS } from "@/lib/passport";
import { brickNumber, MURALS, WALL_COLS, WALL_ROWS, WALL_SIZE, wallState } from "@/lib/wall";

const visitor = { name: "سالم", reason: "فضول", visitId: "v1", number: 7 };
const stored = () => parsePassport(localStorage.getItem("fml-passport"));

describe("lab passport", () => {
  beforeEach(() => {
    issuePassport(visitor);
  });
  it("stamps each station once", () => {
    for (const s of STATIONS) expect(applyStamp(s.code).kind).toBe("stamped");
    expect(applyStamp(STATIONS[0].code).kind).toBe("already");
    expect(stampCount(stored()!)).toBe(6);
  });
  it("rejects a code that is not on any sign", () => {
    expect(applyStamp("NOPE").kind).toBe("unknown");
  });
  it("starts a new visitor with no stamps", () => {
    applyStamp(STATIONS[0].code);
    issuePassport({ ...visitor, visitId: "v2" });
    expect(stampCount(stored()!)).toBe(0);
  });
});

describe("visitor wall", () => {
  it("has complete pictures", () => {
    for (const m of MURALS) {
      expect(m.rows).toHaveLength(WALL_ROWS);
      for (const r of m.rows) expect(r).toHaveLength(WALL_COLS);
    }
  });
  it("lays bricks from the bottom and starts a new wall when full", () => {
    expect(brickNumber(0, WALL_ROWS - 1, 0)).toBe(1);
    expect(wallState(0).laid).toBe(0);
    expect(wallState(WALL_SIZE)).toMatchObject({ wall: 0, remaining: 0 });
    expect(wallState(WALL_SIZE + 1)).toMatchObject({ wall: 1, laid: 1 });
  });
});
