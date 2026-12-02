import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const sql = readFileSync("drizzle/migrations/0081_finance_history_window.sql", "utf8");

describe("finance history RLS backstop", () => {
  it("limits non-super-admin staff to the 30-day IST window", () => {
    expect(sql).toMatch(/has_min_staff_role\(_user_id, 'super_admin'\)/);
    expect(sql).toMatch(/AT TIME ZONE 'Asia\/Kolkata'\)::date - 29/);
  });
  it.each(["refunds", "counter_sales", "counter_sale_payments", "vendor_payments", "supplier_ledger", "booking_receipts", "daily_summaries", "trade_ledger"])("guards %s reads with can_read_finance_row", (table) => {
    expect(sql).toMatch(new RegExp(`ON public\\.${table} FOR SELECT TO authenticated\\s+USING \\([^;]*can_read_finance_row`));
  });
  it("keeps customers reading their own trade ledger rows of any age", () => {
    expect(sql).toMatch(/ON public\.trade_ledger FOR SELECT TO authenticated\s+USING \(profile_id = auth\.uid\(\) OR/);
  });
});
