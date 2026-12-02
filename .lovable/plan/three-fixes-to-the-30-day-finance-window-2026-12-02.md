# Three fixes to the 30-day finance window

Keep the window, its notice and the database backstop (migration 0081) as they are. No migration.

## 1. Customer and wholesale-application downloads are not finance history
- Customers download and Wholesale applications download: remove the 30-day clamp.
- No dates → every row; a date range filters signup / application date as before.
- All other downloads (orders, bookings, vendor payments, counter sales, suppliers, trade outstanding) keep the clamp.

## 2. A booking shows all of its receipts
- Opening a vehicle booking lists every receipt for that booking, older ones included.
- The "last 30 days" note is removed from the booking receipts panel.

## 3. Counter Sales search reaches old sales only by invoice number
- Owner / Manager (limited roles): an invoice-number search finds a sale of any age; a customer name, phone or business-name search shows only that customer's last-30-day sales.
- Super admin: unchanged, every search shows everything.
- The "last 30 days" note stays visible while a limited role searches.

## Technical details
- `src/lib/manage-exports.functions.ts`: delete the `clampFinanceRange(...)` lines in `exportCustomersCsv` (~l.170) and `exportTradeApplicationsCsv` (~l.759); restore plain `from`/`to` filtering.
- `src/lib/vehicles-admin.functions.ts` `listBookingReceipts`: drop `.gte("created_at", financeHistoryStartIso())`, return `historyLimitedFrom: null`, remove unused imports. `src/components/manage/BookingReceipts.tsx`: remove `FinanceHistoryNotice`.
- `src/lib/counter-sales.functions.ts`: new exported pure helper `counterSaleSearchFilters(orderIds, profileIds, windowStartIso | null)` returning
  - `order_id.in.(…)` (never dated)
  - `profile_id.in.(…)` when window is null, else `and(profile_id.in.(…),created_at.gte.<iso>)`
  combined with `.or(...)`. Without a search, the existing `gte` window applies to limited roles. Query keeps using the server admin client, so the RLS backstop doesn't hide old invoice matches.
- `src/routes/manage.counter-sales.tsx`: `FinanceHistoryNotice from={salesData?.historyLimitedFrom}` (no longer hidden while searching).
- Tests: add helper cases to `tests/finance-window.test.ts` (super admin plain `in`; limited invoice filter undated; limited profile filter with `created_at.gte`); update any test expecting the two downloads to be clamped.
- Update the AGENTS.md finance-window rule: customer/KYC lists and single-booking receipts are not clamped; Counter Sales name searches stay in the window, invoice numbers don't.
- Verify: `bun run test`, build log, and a signed-in check of Counter Sales search where possible.
