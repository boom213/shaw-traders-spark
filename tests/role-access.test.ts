import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { can, capabilityForManagePath } from "@/lib/staff-permissions";

const src = (path: string) => readFileSync(path, "utf8");

describe("role and page access", () => {
  it("Owner manages lower staff accounts; only super admin manages Owners and the audit log", () => {
    expect(capabilityForManagePath("/manage/staff")).toBe("staff.team");
    expect(can("owner", "staff.team")).toBe(true);
    expect(can("manager", "staff.team")).toBe(false);
    expect(can("owner", "staff.manage")).toBe(false);
    expect(can("super_admin", "staff.manage")).toBe(true);
  });

  it("home banners and About gallery are Owner and above", () => {
    expect(can("manager", "content")).toBe(false);
    expect(can("owner", "content")).toBe(true);
  });

  it("Owner may save trade terms and category discounts", () => {
    const trade = src("src/lib/trade-admin.functions.ts");
    for (const name of ["setTradeTerms", "applyCategoryDiscount"]) {
      const body = trade.slice(trade.indexOf(`export const ${name}`)).split("export const ")[1] ?? "";
      expect(body).toContain('requireStaff({ capability: "trade" })');
      expect(body).not.toContain("superAdmin: true");
    }
  });

  it("refunds need Manager or above and go through the locking reservation", () => {
    const manage = src("src/lib/manage-data.functions.ts");
    const body = manage.slice(manage.indexOf("export const recordRefund"), manage.indexOf("export const resolvePaymentReview"));
    expect(body).toContain('roleAtLeast(actor.role, "manager")');
    expect(body).toContain('rpc("reserve_refund"');
    expect(body).toContain("idempotencyKey");
  });

  it("Sales Manager cannot use enquiries, reviews, bookings or the overview on the server", () => {
    expect(can("online_sales", "operations")).toBe(false);
    for (const file of ["enquiries", "reviews-admin", "vehicles-admin", "dashboard", "attention"]) {
      expect(src(`src/lib/${file}.functions.ts`)).not.toMatch(/requireStaff\(\)/);
    }
  });

  it("sales money on the Overview is Manager and above", () => {
    const dash = src("src/lib/dashboard.functions.ts");
    expect(dash).toContain('roleAtLeast(actor.role, "manager")');
    expect(dash).toContain("money(summary['weekRevenue'])");
  });
});
