import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { visibleNavCategories } from "@/lib/catalog";

describe("visibleNavCategories", () => {
  it("keeps only categories with products, in order", () => {
    const cats = [
      { slug: "chargers", hasProducts: true },
      { slug: "motors", hasProducts: false },
      { slug: "lighting", hasProducts: true },
      { slug: "controllers" },
      { slug: "wheels", hasProducts: true },
    ];
    expect(visibleNavCategories(cats).map((c) => c.slug)).toEqual(["chargers", "lighting", "wheels"]);
    expect(visibleNavCategories(null)).toEqual([]);
  });
});

describe("main menu", () => {
  it("puts Categories right after Shop in desktop and phone menus", () => {
    const src = readFileSync("src/components/site/Header.tsx", "utf8");
    expect(src).toMatch(/\{ to: "\/shop", label: t\("nav\.shop"\) \},\s*\{ to: "\/categories", label: t\("nav\.categories"\) \}/);
    expect(src).toMatch(/\{ to: "\/shop", label: t\("nav\.shopShort"\) \},\s*\{ to: "\/categories", label: t\("nav\.categories"\) \}/);
  });
});
