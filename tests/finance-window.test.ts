import { describe, expect, it } from "vitest";
import { clampFinanceRange, financeHistoryStart } from "../src/lib/finance-window";

// 2026-12-02 10:00 IST
const now = new Date("2026-12-02T04:30:00Z");

describe("finance history window", () => {
  it("leaves super admin unchanged", () => {
    expect(clampFinanceRange("super_admin", "2020-01-01", "2026-12-02", now)).toMatchObject({ from: "2020-01-01", to: "2026-12-02", limited: false, earliest: null });
  });
  it("gives a manager with no dates the last 30 days", () => {
    expect(clampFinanceRange("manager", null, null, now)).toMatchObject({ from: "2026-11-03", to: "2026-12-02", limited: true, earliest: "2026-11-03", empty: false });
  });
  it("clamps a manager asking for last year to the window", () => {
    expect(clampFinanceRange("manager", "2025-12-01", "2026-12-02", now)).toMatchObject({ from: "2026-11-03", to: "2026-12-02", clamped: true });
  });
  it("returns an empty range for an owner asking only for an old range", () => {
    const r = clampFinanceRange("owner", "2026-01-01", "2026-01-31", now);
    expect(r.empty).toBe(true);
    expect(r.to! < r.from!).toBe(true);
  });
  it("caps a future date at today", () => {
    expect(clampFinanceRange("staff", "2026-11-20", "2027-01-01", now)).toMatchObject({ from: "2026-11-20", to: "2026-12-02" });
  });
  it("uses India time at midnight edges", () => {
    // 2026-12-01 18:29 UTC = 23:59 IST on Dec 1; 18:30 UTC = 00:00 IST on Dec 2
    expect(financeHistoryStart(new Date("2026-12-01T18:29:00Z"))).toBe("2026-11-02");
    expect(financeHistoryStart(new Date("2026-12-01T18:30:00Z"))).toBe("2026-11-03");
  });
});
