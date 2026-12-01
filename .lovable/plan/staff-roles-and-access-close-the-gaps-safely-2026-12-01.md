# Staff roles and access: close the gaps safely

Goal: make each staff role only able to do what its pages promise, on the server and in the database, without changing anything customers or the correct roles do today.

## What I checked (confirmed this turn)
- Every staff permission comes from one table (`staff-permissions.ts`): Sales Manager < Staff < Manager < Owner < Super admin.
- The database's own rules for most private tables only ask "is this person any staff?" (`is_staff`), so a Sales Manager passes them too.
- Signed-in users still hold insert/update/delete rights on almost every public table (only orders, order_items, product_enquiries, stock_alerts were tightened before).
- The browser itself only writes to: saved addresses, own profile, own cart/wishlist lists, the search-miss log, and file uploads (product photos, review photos, wholesale documents, brand catalogue via a signed link). Everything staff do goes through server functions.
- `recordRefund` uses the Orders permission (Sales Manager can refund), and its "amount left" check is not locked.
- The profile guard keeps credit limit / tier / terms unchanged unless the caller is the database owner or a staff user session. Server functions run as the service key with no user, so these edits are silently reverted.

## Order of work (each step tested before the next)

### 1. Database lock-down (gap 1)
- New migration that removes insert/update/delete for signed-in users on every staff-only table (products, product_images, compatibility, price_tiers, coupons, reviews moderation, hero_slides, about photos, orders, order_items, order_events, vehicle_* tables, service_records, service_schedule, test rides, bookings, audit_log, refunds, counter sales/payments, vendor payments, outreach, notifications, error/health logs, trade notes, etc.).
- Keep exactly the customer paths that exist today: own profile, own addresses, own user_lists, own review insert, own wholesale application insert/update, and the RPCs customers use.
- Reads of audit log, refunds, counter sales/payments, vendor payments, notifications, error log, trade applications, trade notes, outreach and the trade-docs storage bucket limited to Manager+ (finance/audit to Owner+), using a new `has_min_staff_role()` helper.
- Before applying: list every `supabase.from(...)` / storage call in browser code (done above) and confirm none touches a revoked table.

### 2. Refunds (gap 2)
- Refunds require Manager or above.
- New locking database function: locks the order row, checks the remaining amount and inserts the refund in one step.
- Razorpay refund call sends an idempotency key (order + amount + request id), so a double click cannot refund twice.

### 3. Credit limit / tier / terms really save (gap 3)
- First a live test to confirm the bug (change a test customer's credit limit, reload).
- Move `setTradeTerms` and `updateManagedCustomer` trade fields into a server-only locked database function (same pattern as wholesale approval); the guard trigger stays for customers.

### 4. Sales Manager is online-orders-only on the server too (gap 5)
- Raise enquiries, reviews, bookings/leads/service records and the Overview dashboard functions from "online-orders" to "operations" (Staff).

### 5. Business-decision items (gaps 4, 6, 7, 8) — follow the answers to the questions
- Owner trade controls: Owner can save credit terms, apply category discounts and change a customer's tier later (server raised from Super admin to Owner; buttons stay visible).
- Revenue tiles on Overview: money figures (week, 30 days, best-seller revenue) shown to Manager and above, hidden from the server response for Staff; Staff keep counts.
- Home banner / About gallery: stay in Site Settings; their server functions raised from Manager to Owner and above.
- Staff accounts: Owner can invite, remove and change Sales Manager, Staff and Manager accounts (server-checked, audited); only Super admin can grant, change or remove Owner or Super admin. Staff Access page opens for Owner showing only what they may change; audit log stays Super admin.

### 6. Small mismatches (gap 9)
- Supplier PDF and CSV export use the same permission.
- Overview alerts only run for roles that can see them (no silent failures for Staff).
- Storefront staff menu reads the same table as the sidebar, so all permitted pages appear.
- Remove unused `customerPageAccess`.

## What must not break (checked after each step)
- Guests: browse, track with secret link. Customers: sign in, cart, wishlist, addresses, checkout, reviews with photos, wholesale application with documents.
- Each staff role signs in and opens every page it has today; Sales Manager still works orders.
- Counter Sales, quotes, vendor/supplier payments, showroom receipts still save.
- Full test suite + new tests per rule (refund role and double-refund, trade terms save, Sales Manager blocked from enquiries/reviews/bookings, signed-in non-staff and Sales Manager cannot write products directly).

## Technical details
- Helper: `public.has_min_staff_role(uid uuid, min staff_role)` SECURITY DEFINER, ranks matching staff-permissions.ts.
- Policies rewritten from `is_staff()` to the helper where reads are narrowed; write policies dropped together with grants (server uses service role, which bypasses RLS).
- `record_refund_locked(p_order_id, p_amount, ...)` with `SELECT ... FOR UPDATE`; Razorpay call happens before insert using `X-Razorpay-Idempotency` style key stored on the refund row (new nullable column `idempotency_key`, unique).
- `set_customer_trade_terms(...)` SECURITY DEFINER, EXECUTE to service_role only.
- AGENTS.md rules: staff tables have no authenticated write grants; refunds Manager+ and locked; trade fields change only via definer functions.
