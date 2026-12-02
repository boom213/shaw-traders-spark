import { createServerFn } from "@tanstack/react-start";
import { clampFinanceRange, financeHistoryStartIso } from "@/lib/finance-window";
import { productThumbnailUrl } from "@/lib/product-photo";

type Row = Record<string, any>;

let hasBusinessName: boolean | null = null;

type OptionalBusinessNameResult = {
  data: any;
  error: { code?: string; message?: string } | null;
  count?: number | null;
};

async function withOptionalBusinessName(
  query: (includeBusinessName: boolean) => PromiseLike<OptionalBusinessNameResult>,
): Promise<OptionalBusinessNameResult> {
  if (hasBusinessName === false) return query(false);
  const result = await query(true);
  if (result.error?.code !== "42703") {
    if (!result.error) hasBusinessName = true;
    return result;
  }
  hasBusinessName = false;
  console.warn("profiles.business_name is missing; apply migration 0057_wholesaler_business_name.sql. Falling back to contact names.");
  return query(false);
}

export type CounterCustomer = {
  id: string;
  /** Business name when the wholesaler has one, else contact person, else email. */
  name: string;
  /** Contact person, so the counter can see who to ask for. */
  contactName: string;
  email: string;
  phone: string;
  priceTier: "trade" | "distributor";
  creditLimit: number;
  paymentTermsDays: number;
  balance: number;
  overdue: boolean;
  address: Record<string, string> | null;
};

export type CounterProduct = {
  id: string;
  sku: string;
  name: string;
  stock: number;
  retailPrice: number | null;
  wholesalePrice: number | null;
  image: string | null;
  rackLocation: string | null;
};

export function mapCounterProduct(row: Row, priceTier: string): CounterProduct {
  const tiers = ((row['price_tiers'] ?? []) as Row[]).filter((tier) => tier['tier'] === priceTier).sort((a, b) => Number(a['min_qty']) - Number(b['min_qty']));
  const images = ((row['product_images'] ?? []) as Row[]).sort((a, b) => Number(a['sort_order']) - Number(b['sort_order']));
  const image = images[0]?.['url'] ? String(images[0]['url']) : null;
  return {
    id: String(row['id']),
    sku: String(row['sku']),
    name: String(row['name']),
    stock: Number(row['stock']),
    retailPrice: row['price'] == null ? null : Number(row['price']),
    wholesalePrice: tiers[0]?.['price'] == null ? (row['price'] == null ? null : Number(row['price'])) : Number(tiers[0]['price']),
    image: productThumbnailUrl(image),
    rackLocation: row['rack_location'] ? String(row['rack_location']) : null,
  };
}

export type CounterPaymentVendor = {
  id: string;
  name: string;
};

export type CounterPayment = {
  id: string; amount: number; method: string; reference: string | null; note: string | null;
  receivedOn: string; recordedBy: string; vendorName: string | null;
  status: "cleared" | "pending" | "bounced"; clearedOn: string | null;
  voidedAt: string | null; voidReason: string | null;
};

export type CounterSale = {
  orderId: string;
  humanId: string;
  token: string;
  customerId: string;
  customerName: string;
  customerPhone: string;
  invoiceKind: "gst" | "non_gst";
  total: number;
  tax: number;
  paid: number;
  balance: number;
  paymentStatus: string;
  createdAt: string;
  createdBy: string;
  createdByEmail: string;
  dueDate: string | null;
  cancelledAt: string | null;
  cancelReason: string | null;
  note: string | null;
  overrideReason: string | null;
  items: Array<{ name: string; sku: string; qty: number; price: number; image: string | null; rackLocation: string | null }>;
  payments: CounterPayment[];
};

async function counterAdmin() {
  const { requireStaff, logAudit } = await import("@/lib/staff.server");
  const actor = await requireStaff({ manager: true });
  const { supabaseAdmin: sb } = await import("@/integrations/supabase/client.server");
  return { sb, actor, logAudit };
}

export const counterSaleSetup = createServerFn({ method: "POST" }).handler(async (): Promise<{
  gst: { enabled: boolean; rate: number; included: boolean; gstin: string };
  vendors: CounterPaymentVendor[];
}> => {
  const { sb } = await counterAdmin();
  const [{ data: settings }, { data: vendors, error: vendorError }] = await Promise.all([
    sb.from("shop_settings").select("gst_enabled, gst_rate, prices_include_gst, gstin").maybeSingle(),
    sb.from("qr_vendors").select("id, name").eq("active", true).order("name"),
  ]);
  if (vendorError) throw new Error(vendorError.message);
  const vendorRows = ((vendors ?? []) as Row[]).map((vendor): CounterPaymentVendor => ({ id: String(vendor['id']), name: String(vendor['name']) }));
  return {
    gst: { enabled: Boolean(settings?.gst_enabled), rate: Number(settings?.gst_rate ?? 0), included: Boolean(settings?.prices_include_gst), gstin: String(settings?.gstin ?? "") },
    vendors: vendorRows,
  };
});

export type CounterCustomerChoice = Pick<CounterCustomer, "id" | "name" | "contactName" | "email" | "phone">;

/** Wholesalers are known by the name they trade under, not the contact person. */
const displayName = (profile: { business_name?: string | null; full_name?: string | null; email?: string | null }) =>
  String(profile.business_name || profile.full_name || profile.email || "Wholesale customer");

export const searchCounterCustomers = createServerFn({ method: "POST" })
  .inputValidator((data: { q?: string } | undefined) => ({ q: String(data?.q ?? "").trim().slice(0, 120) }))
  .handler(async ({ data }): Promise<CounterCustomerChoice[]> => {
    const { sb } = await counterAdmin();
    const { data: rows, error } = await withOptionalBusinessName((includeBusinessName) => {
      let query = sb.from("profiles").select(includeBusinessName ? "id, business_name, full_name, email, phone" : "id, full_name, email, phone").eq("customer_type", "trade").not("trade_approved_at", "is", null).order(includeBusinessName ? "business_name" : "full_name", { nullsFirst: false }).order("full_name").limit(15);
      if (data.q) { const term = data.q.replace(/[%,()]/g, " "); query = query.or(includeBusinessName ? `business_name.ilike.%${term}%,full_name.ilike.%${term}%,phone.ilike.%${term}%,email.ilike.%${term}%` : `full_name.ilike.%${term}%,phone.ilike.%${term}%,email.ilike.%${term}%`); }
      return query;
    });
    if (error) throw new Error(error.message);
    return ((rows ?? []) as Row[]).map((profile) => ({ id: String(profile.id), name: displayName(profile), contactName: String(profile.full_name ?? ""), email: String(profile.email ?? ""), phone: String(profile.phone ?? "") }));
  });

export const counterCustomerDetail = createServerFn({ method: "POST" })
  .inputValidator((data: { customerId: string }) => ({ customerId: String(data?.customerId ?? "") }))
  .handler(async ({ data }): Promise<CounterCustomer | null> => {
    const { sb } = await counterAdmin();
    const [{ data: profile, error }, { data: address }, { data: balance }, { data: overdue }] = await Promise.all([
      withOptionalBusinessName((includeBusinessName) => sb.from("profiles").select(includeBusinessName ? "id, business_name, full_name, email, phone, price_tier, credit_limit, payment_terms_days, customer_type, trade_approved_at" : "id, full_name, email, phone, price_tier, credit_limit, payment_terms_days, customer_type, trade_approved_at").eq("id", data.customerId).maybeSingle()),
      sb.from("addresses").select("name, phone, line1, landmark, city, state, pincode").eq("profile_id", data.customerId).order("is_default", { ascending: false }).order("created_at", { ascending: false }).limit(1).maybeSingle(),
      sb.rpc("trade_balance", { _profile_id: data.customerId }),
      sb.rpc("trade_overdue", { _profile_id: data.customerId }),
    ]);
    if (error) throw new Error(error.message);
    if (!profile || profile.customer_type !== "trade" || !profile.trade_approved_at) return null;
    return { id: String(profile.id), name: displayName(profile), contactName: String(profile.full_name ?? ""), email: String(profile.email ?? ""), phone: String(profile.phone ?? ""), priceTier: profile.price_tier === "distributor" ? "distributor" : "trade", creditLimit: Number(profile.credit_limit ?? 0), paymentTermsDays: Number(profile.payment_terms_days ?? 0), balance: Number(balance ?? 0), overdue: Boolean(overdue), address: address ? Object.fromEntries(Object.entries(address).filter(([, value]) => value != null)) as Record<string, string> : null };
  });

/** Same score cut-off the storefront search uses for "close enough" matches. */
const COUNTER_SEARCH_MIN_SCORE = 0.28;

/**
 * Orders billing search results: ranked storefront-search hits first (they
 * understand categories, typos and vehicle models), then any extra plain-text
 * matches (shelf, scooters), with in-stock items ahead of out-of-stock ones.
 */
export function orderCounterResults<T extends { id: string; stock: number }>(rankedIds: string[], rows: T[], limit = 30): T[] {
  const rank = new Map(rankedIds.map((id, i) => [id, i]));
  const position = (row: T) => rank.get(row.id) ?? rankedIds.length;
  return [...rows]
    .sort((a, b) => Number(b.stock > 0) - Number(a.stock > 0) || position(a) - position(b))
    .slice(0, limit);
}

export const searchCounterProducts = createServerFn({ method: "POST" })
  .inputValidator((data: { q?: string; customerId?: string }) => ({ q: String(data?.q ?? "").trim().slice(0, 120), customerId: String(data?.customerId ?? "") }))
  .handler(async ({ data }): Promise<CounterProduct[]> => {
    const { sb } = await counterAdmin();
    const select = "id, sku, name, price, stock, rack_location, product_images(url, sort_order), price_tiers(tier, price, min_qty)";
    const customerLookup = sb.from("profiles").select("price_tier, customer_type, trade_approved_at").eq("id", data.customerId).maybeSingle();

    if (!data.q) {
      const [{ data: customer }, { data: rows, error }] = await Promise.all([
        customerLookup,
        sb.from("products").select(select).eq("status", "visible").gt("stock", 0).order("name").limit(30),
      ]);
      if (!customer || customer.customer_type !== "trade" || !customer.trade_approved_at) return [];
      if (error) throw new Error(error.message);
      return ((rows ?? []) as Row[]).map((row) => mapCounterProduct(row, customer.price_tier));
    }

    // Counter Sales may exceed stock, so out-of-stock items are listed too.
    const [{ normaliseSearch }, { ilikeAny }] = await Promise.all([import("@/lib/search-terms"), import("@/lib/postgrest-filter")]);
    const textFilter = ilikeAny(["name", "sku", "brand", "model", "rack_location"], data.q);
    const [{ data: customer }, { data: hits }, { data: textRows, error }] = await Promise.all([
      customerLookup,
      sb.rpc("search_product_ids", { p_term: normaliseSearch(data.q), p_limit: 60 }),
      textFilter
        ? sb.from("products").select(select).eq("status", "visible").or(textFilter).order("name").limit(30)
        : Promise.resolve({ data: [] as Row[], error: null }),
    ]);
    if (!customer || customer.customer_type !== "trade" || !customer.trade_approved_at) return [];
    if (error) throw new Error(error.message);

    const rankedIds = ((hits ?? []) as { id: string; score: number }[])
      .filter((hit) => hit.score >= COUNTER_SEARCH_MIN_SCORE)
      .map((hit) => String(hit.id));
    const rows = new Map(((textRows ?? []) as Row[]).map((row) => [String(row['id']), row]));
    const missing = rankedIds.filter((id) => !rows.has(id)).slice(0, 30);
    if (missing.length > 0) {
      const { data: rankedRows, error: rankedError } = await sb.from("products").select(select).eq("status", "visible").in("id", missing);
      if (rankedError) throw new Error(rankedError.message);
      for (const row of (rankedRows ?? []) as Row[]) rows.set(String(row['id']), row);
    }
    const products = [...rows.values()].map((row) => mapCounterProduct(row, customer.price_tier));
    return orderCounterResults(rankedIds, products);
  });

/** PostgREST .or() parts for a Counter Sales search. Exact invoice matches are single records (any age);
 * partial invoice and customer matches stay inside the finance window for roles below super admin. */
export function counterSaleSearchFilters(exactOrderIds: string[], partialOrderIds: string[], profileIds: string[], windowStartIso: string | null): string[] {
  const filters: string[] = [];
  if (exactOrderIds.length) filters.push(`order_id.in.(${exactOrderIds.join(",")})`);
  if (partialOrderIds.length) {
    const inPartialOrders = `order_id.in.(${partialOrderIds.join(",")})`;
    filters.push(windowStartIso ? `and(${inPartialOrders},created_at.gte.${windowStartIso})` : inPartialOrders);
  }
  if (profileIds.length) {
    const inProfiles = `profile_id.in.(${profileIds.join(",")})`;
    filters.push(windowStartIso ? `and(${inProfiles},created_at.gte.${windowStartIso})` : inProfiles);
  }
  return filters;
}

export const listCounterSales = createServerFn({ method: "POST" })
  .inputValidator((data: { q?: string; page?: number } | undefined) => ({ q: String(data?.q ?? "").trim().slice(0, 120), page: Math.max(0, Math.floor(Number(data?.page ?? 0))) }))
  .handler(async ({ data }): Promise<{ items: CounterSale[]; total: number; historyLimitedFrom: string | null }> => {
    const { sb, actor } = await counterAdmin();
    // Lists are clamped to the finance window below super admin; only an exact invoice-number match reaches an older single sale.
    const historyLimitedFrom = clampFinanceRange(actor.role, null, null).earliest;
    let exactOrderIdsForSearch: string[] | null = null;
    let partialOrderIdsForSearch: string[] | null = null;
    let profileIdsForSearch: string[] | null = null;
    if (data.q) {
      const term = data.q.replace(/[%,()]/g, " ");
      const [{ data: matchingOrders }, { data: matchingProfiles }] = await Promise.all([
        sb.from("orders").select("id, human_id").ilike("human_id", `%${term}%`).limit(100),
        withOptionalBusinessName((includeBusinessName) => sb.from("profiles").select("id").or(includeBusinessName ? `business_name.ilike.%${term}%,full_name.ilike.%${term}%,phone.ilike.%${term}%` : `full_name.ilike.%${term}%,phone.ilike.%${term}%`).limit(100)),
      ]);
      const normalizedQuery = data.q.trim().toLowerCase();
      exactOrderIdsForSearch = ((matchingOrders ?? []) as Row[]).filter((row) => String(row['human_id'] ?? "").trim().toLowerCase() === normalizedQuery).map((row) => String(row['id']));
      partialOrderIdsForSearch = ((matchingOrders ?? []) as Row[]).filter((row) => String(row['human_id'] ?? "").trim().toLowerCase() !== normalizedQuery).map((row) => String(row['id']));
      profileIdsForSearch = ((matchingProfiles ?? []) as Row[]).map((row) => String(row.id));
    }
    const filters = counterSaleSearchFilters(exactOrderIdsForSearch ?? [], partialOrderIdsForSearch ?? [], profileIdsForSearch ?? [], historyLimitedFrom ? financeHistoryStartIso() : null);
    if (data.q && filters.length === 0) return { items: [], total: 0, historyLimitedFrom };
    const { data: rows, error, count } = await withOptionalBusinessName((includeBusinessName) => {
      let query = sb.from("counter_sales").select(`order_id, profile_id, invoice_kind, price_override_reason, note, created_by_name, created_by_email, cancelled_at, cancel_reason, created_at, orders!inner(human_id), profiles!inner(${includeBusinessName ? "business_name, " : ""}full_name, phone)`, { count: "exact" }).order("created_at", { ascending: false });
      if (filters.length) query = query.or(filters.join(","));
      else if (historyLimitedFrom) query = query.gte("created_at", financeHistoryStartIso());
      return query.range(data.page * 8, data.page * 8 + 7);
    });
    if (error) throw new Error(error.message);
    const orderIds = ((rows ?? []) as Row[]).map((row) => String(row['order_id']));
    const profileIds = [...new Set(((rows ?? []) as Row[]).map((row) => String(row['profile_id'])))];
    if (orderIds.length === 0) return { items: [], total: count ?? 0, historyLimitedFrom };
    const [{ data: orders }, { data: profiles }, { data: items }, { data: payments }] = await Promise.all([
      sb.from("orders").select("id, human_id, public_token, total, tax_amount, payment_status, credit_due_date").in("id", orderIds),
      withOptionalBusinessName((includeBusinessName) => sb.from("profiles").select(includeBusinessName ? "id, business_name, full_name, phone" : "id, full_name, phone").in("id", profileIds)),
      sb.from("order_items").select("order_id, name_snapshot, qty, price_snapshot, image_snapshot, products(sku, rack_location)").in("order_id", orderIds),
      sb.from("counter_sale_payments").select("id, order_id, amount, method, reference, note, received_on, recorded_by_name, created_at, status, cleared_on, voided_at, void_reason, qr_vendors(name)").in("order_id", orderIds),
    ]);
    const orderMap = new Map(((orders ?? []) as Row[]).map((item) => [String(item['id']), item]));
    const profileMap = new Map(((profiles ?? []) as Row[]).map((item) => [String(item['id']), item]));
    const itemsMap = new Map<string, Row[]>();
    for (const item of (items ?? []) as Row[]) itemsMap.set(String(item['order_id']), [...(itemsMap.get(String(item['order_id'])) ?? []), item]);
    const paymentsMap = new Map<string, Row[]>();
    for (const payment of (payments ?? []) as Row[]) paymentsMap.set(String(payment['order_id']), [...(paymentsMap.get(String(payment['order_id'])) ?? []), payment]);
    const mapped = ((rows ?? []) as Row[]).map((row): CounterSale => {
      const order = orderMap.get(String(row['order_id'])) ?? {};
      const profile = profileMap.get(String(row['profile_id'])) ?? {};
      const saleItems = itemsMap.get(String(row['order_id'])) ?? [];
      const payments = (paymentsMap.get(String(row['order_id'])) ?? []).sort((a, b) => String(b['created_at']).localeCompare(String(a['created_at'])));
      const total = Number(order?.['total'] ?? 0);
      const paid = payments.reduce((sum, payment) => payment['voided_at'] || payment['status'] === "bounced" ? sum : sum + Number(payment['amount'] ?? 0), 0);
      return {
        orderId: String(row['order_id']), humanId: String(order?.['human_id'] ?? ""), token: String(order?.['public_token'] ?? ""), customerId: String(row['profile_id']), customerName: displayName(profile ?? {}), customerPhone: String(profile?.['phone'] ?? ""), invoiceKind: row['invoice_kind'] === "gst" ? "gst" : "non_gst", total, tax: Number(order?.['tax_amount'] ?? 0), paid, balance: Math.max(0, total - paid), paymentStatus: String(order?.['payment_status'] ?? "cod_pending"), createdAt: String(row['created_at']), createdBy: String(row['created_by_name']), createdByEmail: String(row['created_by_email'] ?? ""), dueDate: order?.['credit_due_date'] ? String(order['credit_due_date']) : null, cancelledAt: row['cancelled_at'] ? String(row['cancelled_at']) : null, cancelReason: row['cancel_reason'] ?? null, note: row['note'] ?? null, overrideReason: row['price_override_reason'] ?? null,
        items: saleItems.map((item) => ({ name: String(item['name_snapshot']), sku: String((item['products'] as Row | null)?.['sku'] ?? ""), qty: Number(item['qty']), price: Number(item['price_snapshot'] ?? 0), image: item['image_snapshot'] ? String(item['image_snapshot']) : null, rackLocation: (item['products'] as Row | null)?.['rack_location'] ? String((item['products'] as Row)['rack_location']) : null })),
        payments: payments.map((payment) => ({ id: String(payment['id']), amount: Number(payment['amount']), method: String(payment['method']), reference: payment['reference'] ?? null, note: payment['note'] ?? null, receivedOn: String(payment['received_on']), recordedBy: String(payment['recorded_by_name']), vendorName: (payment['qr_vendors'] as Row | null)?.['name'] ? String((payment['qr_vendors'] as Row)['name']) : null, status: payment['status'] === "pending" || payment['status'] === "bounced" ? payment['status'] : "cleared", clearedOn: payment['cleared_on'] ? String(payment['cleared_on']) : null, voidedAt: payment['voided_at'] ? String(payment['voided_at']) : null, voidReason: payment['void_reason'] ? String(payment['void_reason']) : null })),
      };
    });
    return { items: mapped, total: count ?? 0, historyLimitedFrom };
  });

export const createCounterSale = createServerFn({ method: "POST" })
  .inputValidator((data: { customerId: string; invoiceKind: string; overrideReason?: string; note?: string; items: Array<{ productId: string; qty: number; unitPrice: number }> }) => ({ customerId: String(data?.customerId ?? ""), invoiceKind: data?.invoiceKind === "gst" ? "gst" : "non_gst", overrideReason: String(data?.overrideReason ?? "").trim().slice(0, 300), note: String(data?.note ?? "").trim().slice(0, 500), items: (data?.items ?? []).slice(0, 100).map((item) => ({ product_id: String(item.productId), qty: Math.max(1, Math.floor(Number(item.qty) || 1)), unit_price: Math.round((Number(item.unitPrice) || 0) * 100) / 100 })) }))
  .handler(async ({ data }) => {
    const { sb, actor, logAudit } = await counterAdmin();
    const { data: created, error } = await sb.rpc("create_counter_sale", { p_profile_id: data.customerId, p_items: data.items, p_invoice_kind: data.invoiceKind, p_override_reason: data.overrideReason, p_note: data.note, p_actor_id: actor.userId, p_actor_name: actor.name, p_actor_email: actor.email });
    if (error) return { ok: false as const, error: error.message };
    const sale = Array.isArray(created) ? created[0] : created;
    if (!sale) return { ok: false as const, error: "The sale could not be created." };
    await logAudit(sb as never, actor, "counter_sale.created", "orders", String(sale.order_id), { customerId: data.customerId, invoiceKind: data.invoiceKind, items: data.items, overrideReason: data.overrideReason, total: sale.total });
    return { ok: true as const, orderId: String(sale.order_id), humanId: String(sale.human_id), token: String(sale.public_token), total: Number(sale.total) };
  });

export const recordCounterPayment = createServerFn({ method: "POST" })
  .inputValidator((data: { orderId: string; amount: number; method: string; reference?: string; note?: string; receivedOn?: string; vendorId?: string }) => ({ orderId: String(data?.orderId ?? ""), amount: Math.round((Number(data?.amount) || 0) * 100) / 100, method: String(data?.method ?? "").trim().slice(0, 60), reference: String(data?.reference ?? "").trim().slice(0, 100), note: String(data?.note ?? "").trim().slice(0, 300), receivedOn: /^\d{4}-\d{2}-\d{2}$/.test(String(data?.receivedOn)) ? String(data.receivedOn) : new Date().toISOString().slice(0, 10), vendorId: String(data?.vendorId ?? "").trim().slice(0, 40) || null }))
  .handler(async ({ data }) => {
    const { sb, actor, logAudit } = await counterAdmin();
    if (!data.method) return { ok: false as const, error: "Choose a payment method." };
    const { data: balance, error } = await sb.rpc("record_counter_sale_payment_with_vendor", { p_order_id: data.orderId, p_amount: data.amount, p_method: data.method, p_reference: data.reference, p_note: data.note, p_received_on: data.receivedOn, p_actor_id: actor.userId, p_actor_name: actor.name, p_actor_email: actor.email, p_vendor_id: data.vendorId } as never);
    if (error) return { ok: false as const, error: error.message };
    await logAudit(sb as never, actor, "counter_sale.payment_recorded", "orders", data.orderId, { amount: data.amount, method: data.method, reference: data.reference, receivedOn: data.receivedOn, vendorId: data.vendorId, balance });
    return { ok: true as const, balance: Number(balance ?? 0) };
  });

export const voidCounterSalePayment = createServerFn({ method: "POST" })
  .inputValidator((data: { paymentId: string; reason: string }) => ({ paymentId: String(data?.paymentId ?? "").slice(0, 40), reason: String(data?.reason ?? "").trim().slice(0, 300) }))
  .handler(async ({ data }) => {
    const { sb, actor, logAudit } = await counterAdmin();
    if (data.reason.length < 3) return { ok: false as const, error: "Add a reason for voiding this payment." };
    const { data: balance, error } = await sb.rpc("void_counter_sale_payment", { p_payment_id: data.paymentId, p_reason: data.reason, p_actor_id: actor.userId, p_actor_name: actor.name });
    if (error) return { ok: false as const, error: error.message };
    await logAudit(sb as never, actor, "counter_sale.payment_voided", "counter_sale_payments", data.paymentId, { reason: data.reason, balance });
    return { ok: true as const, balance: Number(balance ?? 0) };
  });

export const setChequeStatus = createServerFn({ method: "POST" })
  .inputValidator((data: { paymentId: string; status: "cleared" | "bounced"; clearedOn?: string; reason?: string }) => ({ paymentId: String(data?.paymentId ?? "").slice(0, 40), status: data?.status === "bounced" ? "bounced" as const : "cleared" as const, clearedOn: /^\d{4}-\d{2}-\d{2}$/.test(String(data?.clearedOn)) ? String(data.clearedOn) : null, reason: String(data?.reason ?? "").trim().slice(0, 300) }))
  .handler(async ({ data }) => {
    const { sb, actor, logAudit } = await counterAdmin();
    if (data.status === "bounced" && data.reason.length < 3) return { ok: false as const, error: "Add a reason for marking this cheque bounced." };
    const { data: balance, error } = await sb.rpc("set_cheque_status", { p_payment_id: data.paymentId, p_status: data.status, p_cleared_on: data.clearedOn, p_actor_name: actor.name } as never);
    if (error) return { ok: false as const, error: error.message };
    await logAudit(sb as never, actor, "counter_sale.cheque_status", "counter_sale_payments", data.paymentId, { status: data.status, clearedOn: data.clearedOn, reason: data.reason, balance });
    return { ok: true as const, balance: Number(balance ?? 0) };
  });

export const cancelCounterSale = createServerFn({ method: "POST" })
  .inputValidator((data: { orderId: string; reason: string }) => ({ orderId: String(data?.orderId ?? ""), reason: String(data?.reason ?? "").trim().slice(0, 300) }))
  .handler(async ({ data }) => {
    const { sb, actor, logAudit } = await counterAdmin();
    if (data.reason.length < 3) return { ok: false as const, error: "Add a cancellation reason." };
    const { data: cancelled, error } = await sb.rpc("cancel_counter_sale", { p_order_id: data.orderId, p_reason: data.reason, p_actor_id: actor.userId, p_actor_name: actor.name });
    if (error) return { ok: false as const, error: error.message };
    if (!cancelled) return { ok: false as const, error: "This sale is already cancelled or unavailable." };
    await logAudit(sb as never, actor, "counter_sale.cancelled", "orders", data.orderId, { reason: data.reason });
    return { ok: true as const };
  });

export const counterSaleInvoice = createServerFn({ method: "POST" })
  .inputValidator((data: { orderId: string }) => ({ orderId: String(data?.orderId ?? "") }))
  .handler(async ({ data }) => {
    await counterAdmin();
    const { invoicePdfBase64 } = await import("@/lib/invoice.server");
    return invoicePdfBase64(data.orderId);
  });

export const counterSaleStaffInvoice = createServerFn({ method: "POST" })
  .inputValidator((data: { orderId: string }) => ({ orderId: String(data?.orderId ?? "") }))
  .handler(async ({ data }) => {
    await counterAdmin();
    const { invoicePdfBase64 } = await import("@/lib/invoice.server");
    return invoicePdfBase64(data.orderId, true);
  });