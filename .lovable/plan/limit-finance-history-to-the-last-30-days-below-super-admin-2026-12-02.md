# Limit finance history to the last 30 days (below super admin)

## Goal
Every staff role below super admin (Owner, Manager, Sales Manager, Staff) sees only the last 30 days (India time, today included) of finance lists, ledgers, report totals and exports. Super admin sees everything. Current balances and single records (open/print/refund by ID or invoice number) stay fully reachable. The Orders list is unchanged; only its CSV export is limited.

## What users will notice
- Payment Reports, Razorpay Review, Supplier ledger, Vendor Payments, Counter Sales and Booking receipts show only the last 30 days, even if an older range is typed.
- Date pickers on those pages and in Export CSV dialogs cannot go earlier than the window, and default to it.
- One muted line above limited lists: "Showing the last 30 days. Older finance history is available to the super admin."
- Supplier balances, wholesaler outstanding/overdue, customer lifetime value and booking amount due still show full all-time amounts.
- An older counter sale is still found by searching its invoice number.

## Steps
1. Shared window helper with `FINANCE_HISTORY_DAYS = 30`, `financeHistoryStart()` and `clampFinanceRange(role, from, to)`; move the existing India-date helper out of the suppliers file into it. Unit tests for the six cases in the brief.
2. Server clamp, right after the staff check and before any query, using the role from the server staff check only, in: payment reports (page, summary, CSV, PDF), Razorpay reconciliation (+CSV), supplier ledger (+CSV, PDF), vendor dashboard (page + totals, CSV), counter sales list and CSV (invoice-number search bypasses the date limit), order/customer/booking/trade outstanding/trade application CSV exports, Trade & Credit ledger entry list, booking receipts list. Each returns `historyLimitedFrom`. Balance functions are untouched.
3. Audit: add `historyClamped: true` to the existing audit/export-audit entry only when a limited role asked for dates before the window.
4. UI: `min` on date inputs, window defaults, and the muted notice on the pages above and in every Export CSV date-range dialog.
5. Database backstop: one new migration adding `can_read_finance_row` and replacing only the staff SELECT policies on refunds, counter_sales, counter_sale_payments, vendor_payments, supplier_ledger, booking_receipts, daily_summaries and trade_ledger (customers keep reading their own trade ledger rows of any age). No other policy, trigger or check is weakened.
6. AGENTS.md: add the finance-history rule line from the brief.

## Technical details
- New file `src/lib/finance-window.ts`; `suppliers.functions.ts` imports `indianToday` back from it.
- Empty range (to < from) returns no rows, never throws.
- Before writing policies, read each table's current SELECT policies and date columns (e.g. the daily_summaries date column) so customer "own rows" conditions are copied exactly.
- Migration is applied through the migration tool (it manages the journal/snapshot); old migrations are not edited.
- The repo has no SQL test harness, so the RLS check is a rollback-only script run against the database that simulates manager, owner, super admin and customer sessions with a today row and a 40-day-old row, plus a `tests/finance-window-rls.test.ts` asserting the migration's policy text. Results are reported, not left as data.
- Existing Overview (already 30 days) and daily summary preview (today only) are unchanged.

## Verification
- `bun run test` (unit tests incl. new finance-window tests) and build log pass.
- Browser checks signed in as Manager and super admin where test accounts allow; anything not exercised will be reported as unchecked.
