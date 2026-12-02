import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const sql = readFileSync("drizzle/migrations/0082_lock_set_order_gst.sql", "utf8");
const source = readFileSync("src/lib/manage-data.functions.ts", "utf8");

describe("order GST security", () => {
  it("revokes public access after replacing the function and grants only service_role", () => {
    expect(sql).toMatch(/REVOKE ALL ON FUNCTION public\.set_order_gst\(uuid, boolean, numeric\) FROM PUBLIC, anon, authenticated;/);
    expect(sql.indexOf("REVOKE ALL")).toBeGreaterThan(sql.indexOf("$function$;"));
    expect(sql.match(/GRANT[^;]+;/g)).toEqual([
      "GRANT EXECUTE ON FUNCTION public.set_order_gst(uuid, boolean, numeric) TO service_role;",
    ]);
  });
  it("rejects null rates and rates outside 0–40 inclusive", () => {
    expect(sql).toMatch(/IF p_rate IS NULL OR p_rate < 0 OR p_rate > 40 THEN\s+RAISE EXCEPTION 'GST rate must be between 0 and 40';/);
  });
  it("refuses counter sales after locking the order", () => {
    expect(sql).toMatch(/FOR UPDATE;[\s\S]*IF EXISTS \(SELECT 1 FROM public\.counter_sales WHERE order_id = p_order_id\) THEN\s+RAISE EXCEPTION 'GST on counter sales is set when the sale is created';/);
  });
  it("refuses changed totals for every non-pending payment state before updating", () => {
    expect(sql).toMatch(/IF v_order\.payment_status <> 'pending' AND v_total <> v_order\.total THEN\s+RAISE EXCEPTION 'This order is no longer awaiting payment; its total cannot change';/);
    expect(sql.indexOf("IF v_order.payment_status")).toBeLessThan(sql.indexOf("UPDATE public.orders"));
  });
  it("removes the unused order-GST server endpoint", () => {
    expect(source).not.toContain("setOrderGst");
  });
  it("caps newly saved shop GST settings at 40, with a zero floor", () => {
    expect(source).toContain("gst_rate: Math.max(0, Math.min(40, Number(data.gstRate) || 0))");
  });
});