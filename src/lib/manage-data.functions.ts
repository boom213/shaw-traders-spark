import { createServerFn } from "@tanstack/react-start";
import type { OrderStatus, Product } from "@/lib/catalog";
import { resolvedTrackingUrl } from "@/lib/couriers";

type Row = Record<string, any>;

export type ManageOrder = {
  /** True only on the detail view when the signed-in staff member may refund (Manager+). */
  canRefund?: boolean;
  id: string;
  humanId: string;
  token: string;
  status: OrderStatus;
  total: number;
  subtotal: number;
  discount: number;
  shippingFee: number;
  taxAmount: number;
  paymentMethod: string | null;
  paymentStatus: string;
  shippingMethod: string | null;
  address: Record<string, string>;
  alternatePhone: string | null;
  placedAt: string;
  items: { name: string; qty: number; price: number | null; rackLocation: string | null; image: string | null }[];
  courierName: string | null;
  trackingNumber: string | null;
  trackingUrl: string | null;
  refunded: number;
  needsPaymentReview: boolean;
  paymentReviewNote: string | null;
  requests: { id: string; kind: string; reason: string; details: string | null; status: string; createdAt: string }[];
};

const MANAGE_ORDER_SELECT = "id, human_id, public_token, status, subtotal, shipping_fee, discount, total, tax_amount, payment_method, payment_status, shipping_method, address, alternate_phone, placed_at, courier_name, tracking_number, tracking_url, refunded_total, needs_payment_review, payment_review_note, order_items(name_snapshot, price_snapshot, qty, image_snapshot, products(rack_location)), order_requests(id, kind, reason, details, status, created_at)";

const mapManageOrder = (row: Row): ManageOrder => ({
  id: String(row['id']),
  humanId: String(row['human_id']),
  token: String(row['public_token']),
  status: row['status'] as OrderStatus,
  total: Number(row['total']),
  subtotal: Number(row['subtotal'] ?? 0),
  discount: Number(row['discount'] ?? 0),
  shippingFee: Number(row['shipping_fee'] ?? 0),
  taxAmount: Number(row['tax_amount'] ?? 0),
  paymentMethod: row['payment_method'] ?? null,
  paymentStatus: String(row['payment_status']),
  shippingMethod: row['shipping_method'] ?? null,
  address: (row['address'] ?? {}) as Record<string, string>,
  alternatePhone: row['alternate_phone'] ?? null,
  placedAt: String(row['placed_at']),
  items: ((row['order_items'] ?? []) as Row[]).map((i) => ({
    name: String(i['name_snapshot']),
    qty: Number(i['qty']),
    price: i['price_snapshot'] === null || i['price_snapshot'] === undefined ? null : Number(i['price_snapshot']),
    rackLocation: (i['products'] as Row | null)?.['rack_location'] ?? null,
    image: i['image_snapshot'] ? String(i['image_snapshot']) : null,
  })),
  courierName: row['courier_name'] ?? null,
  trackingNumber: row['tracking_number'] ?? null,
  trackingUrl: row['tracking_url'] ?? null,
  refunded: Number(row['refunded_total'] ?? 0),
  needsPaymentReview: Boolean(row['needs_payment_review']),
  paymentReviewNote: row['payment_review_note'] ?? null,
  requests: ((row['order_requests'] ?? []) as Row[]).map((r) => ({
    id: String(r['id']),
    kind: String(r['kind']),
    reason: String(r['reason']),
    details: r['details'] ?? null,
    status: String(r['status']),
    createdAt: String(r['created_at']),
  })),
});

type ManageCapability = "online-orders" | "operations" | "catalogue" | "reports" | "settings";

async function admin(capability: ManageCapability = "operations") {
  const { requireStaff } = await import("@/lib/staff.server");
  await requireStaff({ capability });
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  return supabaseAdmin;
}

/** Admin client plus the signed-in staff member, for changes that must be audited. */
async function adminAs(capability: ManageCapability = "operations") {
  const { requireStaff, logAudit } = await import("@/lib/staff.server");
  const actor = await requireStaff({ capability });
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  return { sb: supabaseAdmin, actor, logAudit };
}

async function requireRetailOrder(sb: Awaited<ReturnType<typeof admin>>, role: string, orderId: string) {
  if (role !== "online_sales") return;
  const { data, error } = await sb.from("counter_sales").select("order_id").eq("order_id", orderId).maybeSingle();
  if (error) throw new Error(error.message);
  if (data) throw new Error("Sales Manager access is limited to retail online orders");
}

async function onlineOrderAdmin(orderId?: string) {
  const context = await adminAs("online-orders");
  if (orderId) await requireRetailOrder(context.sb, context.actor.role, orderId);
  return context;
}

export const manageOrders = createServerFn({ method: "POST" })
  .inputValidator((data: { q?: string; page?: number; pageSize?: number; status?: string; paymentStatus?: string; from?: string; to?: string } | undefined) => ({
    q: String(data?.q ?? "").trim(),
    page: Math.max(0, Math.floor(Number(data?.page ?? 0))),
    pageSize: Math.min(100, Math.max(1, Math.floor(Number(data?.pageSize ?? 8)))),
    status: String(data?.status ?? "").trim(),
    paymentStatus: String(data?.paymentStatus ?? "").trim(),
    from: /^\d{4}-\d{2}-\d{2}$/.test(String(data?.from ?? "")) ? String(data?.from) : null,
    to: /^\d{4}-\d{2}-\d{2}$/.test(String(data?.to ?? "")) ? String(data?.to) : null,
  }))
  .handler(async ({ data }): Promise<{ items: ManageOrder[]; total: number }> => {
    const sb = await admin("online-orders");
    const { releaseStaleOrdersSoon } = await import("@/lib/order-cleanup.server");
    await releaseStaleOrdersSoon();
    const { data: pageRows, error: pageError } = await sb.rpc("manage_order_page", {
      p_query: data.q,
      p_offset: data.page * data.pageSize,
      p_limit: data.pageSize,
      p_status: data.status,
      p_payment_status: data.paymentStatus,
      p_from: data.from,
      p_to: data.to,
    });
    if (pageError) throw new Error(pageError.message);
    const ids = (pageRows ?? []).map((row) => String(row.order_id));
    if (ids.length === 0) return { items: [], total: 0 };
    const { data: rows, error } = await sb
      .from("orders")
      .select(MANAGE_ORDER_SELECT)
      .in("id", ids);
    if (error) throw new Error(error.message);
    const byId = new Map((rows ?? []).map((row) => [String(row.id), row]));
    const items = ids.flatMap((id) => {
      const row = byId.get(id);
      return row ? [mapManageOrder(row)] : [];
    });
    return { items, total: Number(pageRows?.[0]?.total_count ?? 0) };
  });

export const manageOrder = createServerFn({ method: "POST" })
  .inputValidator((data: { orderId: string }) => ({ orderId: String(data?.orderId ?? "") }))
  .handler(async ({ data }): Promise<ManageOrder | null> => {
    const { sb, actor } = await onlineOrderAdmin(data.orderId);
    const { roleAtLeast } = await import("@/lib/staff-permissions");
    const { data: counterSale, error: counterError } = await sb.from("counter_sales").select("order_id").eq("order_id", data.orderId).maybeSingle();
    if (counterError) throw new Error(counterError.message);
    if (counterSale) return null;
    const { data: row, error } = await sb.from("orders").select(MANAGE_ORDER_SELECT).eq("id", data.orderId).maybeSingle();
    if (error) throw new Error(error.message);
    return row ? { ...mapManageOrder(row), canRefund: roleAtLeast(actor.role, "manager") } : null;
  });

export const manageOrderCounts = createServerFn({ method: "POST" }).handler(async (): Promise<{ newOrders: number; counterToday: number }> => {
  const { sb, actor } = await onlineOrderAdmin();
  const { data, error } = await sb.rpc("manage_order_counts");
  if (error) throw new Error(error.message);
  const row = (data?.[0] ?? {}) as Row;
  return { newOrders: Number(row['new_orders'] ?? 0), counterToday: actor.role === "online_sales" ? 0 : Number(row['counter_today'] ?? 0) };
});

export const setOrderStatus = createServerFn({ method: "POST" })
  .inputValidator((data: { id: string; status: OrderStatus }) => ({
    id: String(data?.id ?? ""),
    status: String(data?.status ?? "") as OrderStatus,
  }))
  .handler(async ({ data }) => {
    const { sb, actor, logAudit } = await onlineOrderAdmin(data.id);
    const { data: before } = await sb.from("orders").select("status, human_id").eq("id", data.id).maybeSingle();
    const { error } = await sb.from("orders").update({ status: data.status }).eq("id", data.id);
    if (error) throw new Error(error.message);
    await sb.from("order_events").insert({ order_id: data.id, status: data.status, created_by: actor.name });
    await logAudit(sb as never, actor, "order.status_changed", "orders", data.id, {
      order: before?.human_id ?? data.id,
      from: before?.status ?? null,
      to: data.status,
    });
    const { notifyOrderStatus } = await import("@/lib/notify.server");
    await notifyOrderStatus(data.id, data.status);
    return { ok: true as const };
  });

export type ManageCustomer = {
  id: string;
  phone: string;
  name: string;
  email?: string;
  city?: string;
  customerType: "retail" | "trade";
  priceTier: "retail" | "trade" | "distributor";
  spend: number;
  last: string | null;
};

export const manageCustomers = createServerFn({ method: "POST" })
  .inputValidator((data: { q?: string; page?: number; pageSize?: number } | undefined) => ({
    q: String(data?.q ?? "").trim(),
    page: Math.max(0, Math.floor(Number(data?.page ?? 0))),
    pageSize: Math.min(100, Math.max(1, Math.floor(Number(data?.pageSize ?? 8)))),
  }))
  .handler(async ({ data }): Promise<{ items: ManageCustomer[]; total: number }> => {
    const sb = await admin();
    const { data: rows, error } = await sb.rpc("manage_customer_page", {
      p_query: data.q,
      p_offset: data.page * data.pageSize,
      p_limit: data.pageSize,
    });
    if (error) throw new Error(error.message);
    const items = ((rows ?? []) as Row[]).map((row): ManageCustomer => ({
      id: String(row['id']),
      phone: String(row['phone'] ?? ""),
      name: String(row['name'] ?? "Customer"),
      ...(row['email'] ? { email: String(row['email']) } : {}),
      ...(row['city'] ? { city: String(row['city']) } : {}),
      customerType: row['customer_type'] === "trade" ? "trade" : "retail",
      priceTier: (["retail", "trade", "distributor"].includes(String(row['price_tier'])) ? row['price_tier'] : "retail") as ManageCustomer['priceTier'],
      spend: Number(row['spend'] ?? 0),
      last: row['last_order_at'] ? String(row['last_order_at']) : null,
    }));
    return { items, total: Number((rows?.[0] as Row | undefined)?.['total_count'] ?? 0) };
  });

export type ManageCustomerAddress = {
  id: string;
  name: string;
  phone: string;
  line1: string;
  landmark: string;
  city: string;
  state: string;
  pincode: string;
  isDefault: boolean;
};

export type ManageCustomerDetail = {
  id: string;
  name: string;
  email: string;
  phone: string;
  customerType: "retail" | "trade";
  priceTier: "retail" | "trade" | "distributor";
  creditLimit: number;
  paymentTermsDays: number;
  addresses: ManageCustomerAddress[];
  orderCount: number;
  lifetimeValue: number;
  purchasedProductIds: string[];
};

export type ManageCustomerOrder = {
  id: string;
  humanId: string;
  token: string;
  total: number;
  status: string;
  placedAt: string;
  items: Array<{ productId: string | null; name: string; qty: number; price: number | null }>;
};

export const manageCustomerDetail = createServerFn({ method: "POST" })
  .inputValidator((data: { customerId: string }) => ({ customerId: String(data?.customerId ?? "") }))
  .handler(async ({ data }): Promise<ManageCustomerDetail | null> => {
    const sb = await admin();
    const [{ data: profile, error: profileError }, { data: addresses, error: addressError }, { data: summary, error: summaryError }] = await Promise.all([
      sb.from("profiles").select("id, full_name, email, phone, customer_type, price_tier, credit_limit, payment_terms_days").eq("id", data.customerId).maybeSingle(),
      sb.from("addresses").select("id, name, phone, line1, landmark, city, state, pincode, is_default").eq("profile_id", data.customerId).order("is_default", { ascending: false }).order("created_at", { ascending: false }),
      sb.rpc("manager_customer_order_summary", { p_profile_id: data.customerId }),
    ]);
    if (profileError) throw new Error(profileError.message);
    if (addressError) throw new Error(addressError.message);
    if (summaryError) throw new Error(summaryError.message);
    if (!profile) return null;
    return {
      id: String(profile.id),
      name: String(profile.full_name ?? profile.email ?? "Customer"),
      email: String(profile.email ?? ""),
      phone: String(profile.phone ?? ""),
      customerType: profile.customer_type === "trade" ? "trade" : "retail",
      priceTier: (["retail", "trade", "distributor"].includes(String(profile.price_tier)) ? profile.price_tier : "retail") as ManageCustomerDetail['priceTier'],
      creditLimit: Number(profile.credit_limit ?? 0),
      paymentTermsDays: Number(profile.payment_terms_days ?? 0),
      addresses: ((addresses ?? []) as Row[]).map((address) => ({
        id: String(address['id']),
        name: String(address['name'] ?? profile.full_name ?? ""),
        phone: String(address['phone'] ?? profile.phone ?? ""),
        line1: String(address['line1'] ?? ""),
        landmark: String(address['landmark'] ?? ""),
        city: String(address['city'] ?? ""),
        state: String(address['state'] ?? ""),
        pincode: String(address['pincode'] ?? ""),
        isDefault: Boolean(address['is_default']),
      })),
      orderCount: Number((summary as Row | null)?.['orderCount'] ?? 0),
      lifetimeValue: Number((summary as Row | null)?.['lifetimeValue'] ?? 0),
      purchasedProductIds: (((summary as Row | null)?.['productIds'] ?? []) as unknown[]).map(String),
    };
  });

export const manageCustomerOrders = createServerFn({ method: "POST" })
  .inputValidator((data: { customerId: string; page?: number }) => ({ customerId: String(data?.customerId ?? ""), page: Math.max(0, Math.floor(Number(data?.page ?? 0))) }))
  .handler(async ({ data }): Promise<{ items: ManageCustomerOrder[]; total: number }> => {
    const sb = await admin();
    const from = data.page * 8;
    const { data: orders, error, count } = await sb.from("orders").select("id, human_id, public_token, total, status, placed_at, order_items(product_id, name_snapshot, qty, price_snapshot)", { count: "exact" }).eq("profile_id", data.customerId).order("placed_at", { ascending: false }).range(from, from + 7);
    if (error) throw new Error(error.message);
    return { items: ((orders ?? []) as Row[]).map((order) => ({
        id: String(order['id']),
        humanId: String(order['human_id']),
        token: String(order['public_token']),
        total: Number(order['total'] ?? 0),
        status: String(order['status']),
        placedAt: String(order['placed_at']),
        items: ((order['order_items'] ?? []) as Row[]).map((item) => ({
          productId: item['product_id'] ? String(item['product_id']) : null,
          name: String(item['name_snapshot']),
          qty: Number(item['qty']),
          price: item['price_snapshot'] === null ? null : Number(item['price_snapshot']),
        })),
      })), total: count ?? 0 };
  });

export const updateManagedCustomer = createServerFn({ method: "POST" })
  .inputValidator((data: { customerId: string; customerType: string; priceTier: string; creditLimit: number; paymentTermsDays: number }) => ({
    customerId: String(data?.customerId ?? ""),
    customerType: String(data?.customerType ?? ""),
    priceTier: String(data?.priceTier ?? ""),
    creditLimit: Number(data?.creditLimit ?? 0),
    paymentTermsDays: Number(data?.paymentTermsDays ?? 0),
  }))
  .handler(async ({ data }) => {
    const { requireStaff, logAudit } = await import("@/lib/staff.server");
    const actor = await requireStaff({ superAdmin: true });
    if (!data.customerId) throw new Error("Customer is required");
    if (!(["retail", "trade"] as string[]).includes(data.customerType)) throw new Error("Choose a valid account type");
    if (!(["retail", "trade", "distributor"] as string[]).includes(data.priceTier)) throw new Error("Choose a valid price tier");
    if (!Number.isFinite(data.creditLimit) || data.creditLimit < 0 || data.creditLimit > 100000000) throw new Error("Enter a valid credit limit");
    if (!Number.isInteger(data.paymentTermsDays) || data.paymentTermsDays < 0 || data.paymentTermsDays > 365) throw new Error("Payment terms must be from 0 to 365 days");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: before } = await supabaseAdmin.from("profiles").select("customer_type, price_tier, credit_limit, payment_terms_days, trade_approved_at").eq("id", data.customerId).maybeSingle();
    if (!before) throw new Error("Customer not found");
    const patch = {
      customer_type: data.customerType,
      price_tier: data.priceTier,
      credit_limit: data.creditLimit,
      payment_terms_days: data.paymentTermsDays,
      trade_approved_at: data.customerType === "trade" ? (before.trade_approved_at ?? new Date().toISOString()) : null,
    };
    const { error } = await supabaseAdmin.from("profiles").update(patch as never).eq("id", data.customerId);
    if (error) throw new Error(error.message);
    await logAudit(supabaseAdmin as never, actor, "customer.account_updated", "profiles", data.customerId, { before, after: patch });
    return { ok: true as const };
  });

export const saveManagedCustomerAddress = createServerFn({ method: "POST" })
  .inputValidator((data: { customerId: string; addressId?: string; line1: string; landmark?: string; city: string; state: string; pincode: string; isDefault?: boolean }) => ({
    customerId: String(data?.customerId ?? ""),
    addressId: String(data?.addressId ?? ""),
    line1: String(data?.line1 ?? "").trim().slice(0, 240),
    landmark: String(data?.landmark ?? "").trim().slice(0, 120),
    city: String(data?.city ?? "").trim().slice(0, 80),
    state: String(data?.state ?? "").trim().slice(0, 80),
    pincode: String(data?.pincode ?? "").replace(/\D/g, "").slice(0, 6),
    isDefault: Boolean(data?.isDefault),
  }))
  .handler(async ({ data }) => {
    const { requireStaff, logAudit } = await import("@/lib/staff.server");
    const actor = await requireStaff({ superAdmin: true });
    if (data.line1.length < 5 || data.city.length < 2 || data.state.length < 2 || !/^\d{6}$/.test(data.pincode)) throw new Error("Enter a complete address and 6-digit pincode");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: profile } = await supabaseAdmin.from("profiles").select("full_name, phone").eq("id", data.customerId).maybeSingle();
    if (!profile) throw new Error("Customer not found");
    if (data.isDefault) await supabaseAdmin.from("addresses").update({ is_default: false }).eq("profile_id", data.customerId);
    const values = { profile_id: data.customerId, name: profile.full_name, phone: profile.phone, line1: data.line1, landmark: data.landmark || null, city: data.city, state: data.state, pincode: data.pincode, is_default: data.isDefault };
    const result = data.addressId
      ? await supabaseAdmin.from("addresses").update(values as never).eq("id", data.addressId).eq("profile_id", data.customerId).select("id").maybeSingle()
      : await supabaseAdmin.from("addresses").insert(values as never).select("id").single();
    if (result.error) throw new Error(result.error.message);
    const savedId = String(result.data?.id ?? data.addressId);
    await logAudit(supabaseAdmin as never, actor, data.addressId ? "customer.address_updated" : "customer.address_added", "addresses", savedId, { customerId: data.customerId, address: values });
    return { ok: true as const, id: savedId };
  });

export const deleteManagedCustomerAddress = createServerFn({ method: "POST" })
  .inputValidator((data: { customerId: string; addressId: string }) => ({ customerId: String(data?.customerId ?? ""), addressId: String(data?.addressId ?? "") }))
  .handler(async ({ data }) => {
    const { requireStaff, logAudit } = await import("@/lib/staff.server");
    const actor = await requireStaff({ superAdmin: true });
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.from("addresses").delete().eq("id", data.addressId).eq("profile_id", data.customerId);
    if (error) throw new Error(error.message);
    await logAudit(supabaseAdmin as never, actor, "customer.address_deleted", "addresses", data.addressId, { customerId: data.customerId });
    return { ok: true as const };
  });

export const manageStats = createServerFn({ method: "POST" }).handler(async () => {
  const sb = await admin();
  const { data, error } = await sb.rpc("manager_stats");
  if (error) throw new Error(error.message);
  const stats = (data?.[0] ?? {}) as Row;
  return {
    products: Number(stats['products'] ?? 0),
    categories: Number(stats['categories'] ?? 0),
    noPrice: Number(stats['no_price'] ?? 0),
    noPhoto: Number(stats['no_photo'] ?? 0),
    lowStock: Number(stats['low_stock'] ?? 0),
    outOfStock: Number(stats['out_of_stock'] ?? 0),
    orders: Number(stats['orders'] ?? 0),
    revenue: Number(stats['revenue'] ?? 0),
    customers: Number(stats['customers'] ?? 0),
  };
});

export const manageProducts = createServerFn({ method: "POST" })
  .inputValidator(
    (data: { q?: string; category?: string; only?: string; page?: number } | undefined) => ({
      q: String(data?.q ?? "").trim(),
      category: String(data?.category ?? ""),
      only: String(data?.only ?? "all"),
      page: Math.max(0, Number(data?.page ?? 0)),
    }),
  )
  .handler(async ({ data }): Promise<{ items: Product[]; total: number }> => {
    const sb = await admin("catalogue");
    const { PRODUCT_SELECT, mapProduct } = await import("@/lib/product-map");
    const size = 40;
    let query = sb.from("products").select(PRODUCT_SELECT, { count: "exact" });
    if (data.q) {
      const t = data.q.replace(/[%,()]/g, " ");
      query = query.or(`name.ilike.%${t}%,sku.ilike.%${t}%,brand.ilike.%${t}%,model.ilike.%${t}%`);
    }
    if (data.category) query = query.eq("categories.slug", data.category);
    if (data.only === "no-price") query = query.is("price", null);
    if (data.only === "no-stock") query = query.eq("stock", 0);
    const { data: rows, count, error } = await query
      .order("name")
      .range(data.page * size, data.page * size + size - 1);
    if (error) throw new Error(error.message);
    let items = (rows ?? []).map(mapProduct);
    if (data.only === "no-photo") items = items.filter((p) => p.images.length === 0);
    return { items, total: count ?? 0 };
  });

export const saveProducts = createServerFn({ method: "POST" })
  .inputValidator(
    (data: {
      updates: { id: string; price?: number | null; mrp?: number | null; stock?: number; brand?: string | null; image?: string }[];
    }) => ({ updates: Array.isArray(data?.updates) ? data.updates.slice(0, 200) : [] }),
  )
  .handler(async ({ data }) => {
    const { sb, actor, logAudit } = await adminAs("catalogue");
    const ids = data.updates.map((u) => u.id);
    const { data: before } = await sb.from("products").select("id, name, price, mrp, stock, brand").in("id", ids);
    const beforeById = new Map((before ?? []).map((b) => [String(b.id), b]));
    const changes: Record<string, unknown>[] = [];
    const failed: string[] = [];
    for (const u of data.updates) {
      const patch: Record<string, unknown> = {};
      if (u.price !== undefined) patch['price'] = u.price;
      if (u.mrp !== undefined) patch['mrp'] = u.mrp;
      if (u.stock !== undefined) patch['stock'] = u.stock;
      if (u.brand !== undefined) patch['brand'] = u.brand;
      const prev = beforeById.get(u.id);
      if (Object.keys(patch).length > 0) {
        const { error } = await sb.from("products").update(patch as never).eq("id", u.id);
        if (error) failed.push(String(prev?.name ?? u.id));
        else changes.push({ product: prev?.name ?? u.id, id: u.id, from: prev ?? null, to: patch });
      }
      if (u.image !== undefined) {
        const { error: clearError } = await sb.from("product_images").delete().eq("product_id", u.id).eq("sort_order", 0);
        const { error: imageError } = clearError || !u.image.trim()
          ? { error: clearError }
          : await sb.from("product_images").insert({ product_id: u.id, url: u.image.trim(), sort_order: 0 });
        if (imageError) failed.push(`${String(prev?.name ?? u.id)} (photo)`);
      }
    }
    await logAudit(sb as never, actor, "products.updated", "products", null, {
      count: data.updates.length,
      changes: changes.slice(0, 50),
      failed: failed.slice(0, 50),
    });
    if (failed.length > 0) return { saved: data.updates.length - failed.length, error: `Could not save: ${failed.slice(0, 10).join(", ")}` };
    return { saved: data.updates.length };
  });

export type ShopSettingsRow = {
  orderingMode: string;
  browseBanner: string;
  showShowroomSection: boolean;
  gstEnabled: boolean;
  gstRate: number;
  pricesIncludeGst: boolean;
  gstin: string;
  legalName: string;
  billingAddress: string;
  codEnabled: boolean;
  codLimit: number;
  minOrderValue: number;
  codMinOrderValue: number;
  codPincodes: string;
  ownerWhatsapp: string;
  ownerEmail: string;
  notifyEnabled: boolean;
  defaultHsn: string;
  lowStockThreshold: number;
  supportEmail: string;
  grievanceName: string;
  grievanceEmail: string;
  grievancePhone: string;
  onlinePayments: boolean;
  whatsappReady: boolean;
  /** Only a super admin may change ordering mode, GST and payment settings. */
  isSuperAdmin: boolean;
};

/** Shop-wide payment, GST and cash-on-delivery settings. */
export const getShopSettings = createServerFn({ method: "POST" }).handler(async (): Promise<ShopSettingsRow> => {
  const sb = await admin("settings");
  const { data } = await sb.from("shop_settings").select("*").maybeSingle();
  const { razorpayKeys } = await import("@/lib/razorpay.server");
  const { staffContext } = await import("@/lib/staff.server");
  const ctx = await staffContext();
  return {
    orderingMode: String(data?.ordering_mode ?? "full"),
    browseBanner: String(data?.browse_banner ?? ""),
    showShowroomSection: data?.show_showroom_section !== false,
    gstEnabled: Boolean(data?.gst_enabled ?? true),
    gstRate: Number(data?.gst_rate ?? 18),
    pricesIncludeGst: Boolean(data?.prices_include_gst ?? true),
    gstin: String(data?.gstin ?? ""),
    legalName: String(data?.legal_name ?? ""),
    billingAddress: String(data?.billing_address ?? ""),
    codEnabled: Boolean(data?.cod_enabled ?? true),
    codLimit: Number(data?.cod_limit ?? 2000),
    minOrderValue: Number(data?.min_order_value ?? 0),
    codMinOrderValue: Number(data?.cod_min_order_value ?? 0),
    codPincodes: ((data?.cod_pincodes ?? []) as string[]).join(", "),
    ownerWhatsapp: String(data?.owner_whatsapp ?? "7501849610"),
    ownerEmail: String(data?.owner_email ?? ""),
    notifyEnabled: Boolean(data?.notify_enabled ?? true),
    defaultHsn: String(data?.default_hsn ?? "8507"),
    lowStockThreshold: Number(data?.low_stock_threshold ?? 3),
    supportEmail: String(data?.support_email ?? ""),
    grievanceName: String(data?.grievance_officer_name ?? ""),
    grievanceEmail: String(data?.grievance_officer_email ?? ""),
    grievancePhone: String(data?.grievance_officer_phone ?? ""),
    onlinePayments: razorpayKeys().configured,
    whatsappReady: (await import("@/lib/whatsapp.server")).whatsappConfigured(),
    isSuperAdmin: ctx?.role === "super_admin",
  };
});

export const saveShopSettings = createServerFn({ method: "POST" })
  .inputValidator((data: Omit<ShopSettingsRow, "onlinePayments" | "whatsappReady" | "isSuperAdmin">) => data)
  .handler(async ({ data }) => {
    const { sb, actor, logAudit } = await adminAs("settings");
    const pincodes = String(data.codPincodes ?? "")
      .split(/[^0-9]+/)
      .filter((p) => /^\d{6}$/.test(p));
    const superAdmin = actor.role === "super_admin";
    const current = (await sb.from("shop_settings").select("*").maybeSingle()).data as Row | null;

    // Ordering mode and GST are super-admin only; everyone else keeps the saved values.
    const sensitive = superAdmin
      ? {
          ordering_mode: ["full", "enquiry", "browse"].includes(String(data.orderingMode)) ? String(data.orderingMode) : "full",
          browse_banner: String(data.browseBanner ?? "").trim().slice(0, 300) || null,
          gst_enabled: Boolean(data.gstEnabled),
          gst_rate: Math.max(0, Math.min(50, Number(data.gstRate) || 0)),
          prices_include_gst: Boolean(data.pricesIncludeGst),
          gstin: String(data.gstin ?? "").trim().toUpperCase() || null,
        }
      : {
          ordering_mode: current?.['ordering_mode'] ?? "full",
          browse_banner: current?.['browse_banner'] ?? null,
          gst_enabled: current?.['gst_enabled'] ?? true,
          gst_rate: current?.['gst_rate'] ?? 18,
          prices_include_gst: current?.['prices_include_gst'] ?? true,
          gstin: current?.['gstin'] ?? null,
        };

    const patch = {
      id: true,
      ...sensitive,
      legal_name: String(data.legalName ?? "").trim() || null,
      show_showroom_section: Boolean(data.showShowroomSection),
      billing_address: String(data.billingAddress ?? "").trim() || null,
      cod_enabled: Boolean(data.codEnabled),
      cod_limit: Math.max(0, Number(data.codLimit) || 0),
      min_order_value: Math.max(0, Number(data.minOrderValue) || 0),
      cod_min_order_value: Math.max(0, Number(data.codMinOrderValue) || 0),
      cod_pincodes: pincodes,
      owner_whatsapp: String(data.ownerWhatsapp ?? "").replace(/\D/g, "").slice(-12) || "7501849610",
      owner_email: String(data.ownerEmail ?? "").trim() || null,
      notify_enabled: Boolean(data.notifyEnabled),
      default_hsn: String(data.defaultHsn ?? "").trim() || "8507",
      low_stock_threshold: Math.max(0, Math.min(99, Number(data.lowStockThreshold) || 3)),
      support_email: String(data.supportEmail ?? "").trim() || null,
      grievance_officer_name: String(data.grievanceName ?? "").trim() || null,
      grievance_officer_email: String(data.grievanceEmail ?? "").trim() || null,
      grievance_officer_phone: String(data.grievancePhone ?? "").replace(/[^\d+]/g, "") || null,
    };
    const { error } = await sb.from("shop_settings").upsert(patch);
    if (error) return { ok: false as const, error: error.message };
    await logAudit(sb, actor, "settings.updated", "shop_settings", "1", patch as never);
    if (superAdmin && String(current?.['ordering_mode'] ?? "full") !== sensitive.ordering_mode) {
      await logAudit(sb, actor, "settings.ordering_mode", "shop_settings", "1", {
        from: current?.['ordering_mode'] ?? "full",
        to: sensitive.ordering_mode,
      } as never);
    }
    return { ok: true as const };
  });

/** Turn GST on or off for one order (and set its rate), recomputing the tax. */
export const setOrderGst = createServerFn({ method: "POST" })
  .inputValidator((data: { orderId: string; enabled: boolean; rate?: number }) => ({
    orderId: String(data?.orderId ?? ""),
    enabled: Boolean(data?.enabled),
    rate: data?.rate === undefined ? 0 : Math.max(0, Math.min(50, Number(data.rate) || 0)),
  }))
  .handler(async ({ data }) => {
    const { sb, actor, logAudit } = await onlineOrderAdmin(data.orderId);
    const { error } = await sb.rpc("set_order_gst", {
      p_order_id: data.orderId,
      p_enabled: data.enabled,
      p_rate: data.rate ?? 0,
    });
    if (error) return { ok: false as const, error: error.message };
    await logAudit(sb, actor, "order.gst_changed", "orders", data.orderId, data as never);
    return { ok: true as const };
  });

/** Courier name and tracking number for a dispatched order. */
export const setTracking = createServerFn({ method: "POST" })
  .inputValidator((data: { id: string; courier: string; trackingNumber: string; trackingUrl?: string; markShipped?: boolean }) => ({
    id: String(data?.id ?? ""),
    courier: String(data?.courier ?? "").trim().slice(0, 80),
    trackingNumber: String(data?.trackingNumber ?? "").trim().slice(0, 80),
    trackingUrl: String(data?.trackingUrl ?? "").trim().slice(0, 300),
    markShipped: data?.markShipped !== false,
  }))
  .handler(async ({ data }) => {
    const { sb, actor, logAudit } = await onlineOrderAdmin(data.id);
    if (!data.courier || !data.trackingNumber) return { ok: false as const, error: "Add both the courier and the tracking number." };
    const trackingUrl = resolvedTrackingUrl(data.courier, data.trackingNumber, data.trackingUrl);

    const patch: Record<string, unknown> = {
      courier_name: data.courier,
      tracking_number: data.trackingNumber,
      tracking_url: trackingUrl,
      shipped_at: new Date().toISOString(),
    };
    if (data.markShipped) patch['status'] = "shipped";
    const { error } = await sb.from("orders").update(patch as never).eq("id", data.id);
    if (error) return { ok: false as const, error: error.message };

    await sb.from("order_events").insert({
      order_id: data.id,
      status: (data.markShipped ? "shipped" : "packed") as never,
      note: `${data.courier} · ${data.trackingNumber}`,
      created_by: actor.name,
    } as never);
    await logAudit(sb as never, actor, "order.tracking_added", "orders", data.id, patch);

    const { notifyOrderStatus } = await import("@/lib/notify.server");
    await notifyOrderStatus(data.id, data.markShipped ? "shipped" : "packed");
    return { ok: true as const };
  });

/** Approve or decline a cancellation / return request. */
export const decideOrderRequest = createServerFn({ method: "POST" })
  .inputValidator((data: { requestId: string; approve: boolean; note?: string }) => ({
    requestId: String(data?.requestId ?? ""),
    approve: Boolean(data?.approve),
    note: String(data?.note ?? "").trim().slice(0, 300),
  }))
  .handler(async ({ data }) => {
    const { sb, actor, logAudit } = await adminAs("online-orders");
    const { data: req } = await sb
      .from("order_requests")
      .select("id, order_id, kind, status")
      .eq("id", data.requestId)
      .maybeSingle();
    if (!req) return { ok: false as const, error: "Request not found." };
    await requireRetailOrder(sb, actor.role, String(req.order_id));
    if (req.status !== "pending") return { ok: false as const, error: "This request was already answered." };

    const { error: decideError } = await sb
      .from("order_requests")
      .update({
        status: data.approve ? "approved" : "rejected",
        decided_by: actor.name,
        decided_at: new Date().toISOString(),
        decision_note: data.note || null,
      } as never)
      .eq("id", req.id);
    if (decideError) return { ok: false as const, error: "Could not save your decision. Please try again." };

    if (data.approve) {
      const next = req.kind === "return" ? "returned" : "cancelled";
      const { error: orderError } = await sb
        .from("orders")
        .update({
          status: next as never,
          ...(req.kind === "return" ? { return_reason: data.note || null } : { cancel_reason: data.note || null }),
        } as never)
        .eq("id", req.order_id);
      if (orderError) {
        return { ok: false as const, error: "The request was approved, but the order status did not change. Please update the order status by hand." };
      }
      await sb.from("order_events").insert({
        order_id: req.order_id,
        status: next as never,
        note: `${req.kind === "return" ? "Return" : "Cancellation"} approved${data.note ? ` — ${data.note}` : ""}`,
        created_by: actor.name,
      } as never);
      if (req.kind === "cancellation") {
        await sb.rpc("release_order", { p_order_id: req.order_id, p_reason: "Cancelled at the customer's request" });
      }
    }

    await logAudit(sb as never, actor, `order.${req.kind}_${data.approve ? "approved" : "rejected"}`, "orders", req.order_id, {
      note: data.note,
    });
    const { notifyRequestDecision } = await import("@/lib/notify.server");
    await notifyRequestDecision(String(req.order_id), String(req.kind), data.approve, data.note);
    return { ok: true as const };
  });

/** Record a refund against the payment (through Razorpay when it was paid online). */
export const recordRefund = createServerFn({ method: "POST" })
  .inputValidator((data: { orderId: string; amount: number; note?: string; viaRazorpay?: boolean; requestId?: string }) => ({
    orderId: String(data?.orderId ?? ""),
    amount: Math.max(0, Number(data?.amount) || 0),
    note: String(data?.note ?? "").trim().slice(0, 300),
    viaRazorpay: data?.viaRazorpay !== false,
    requestId: String(data?.requestId ?? "").replace(/[^a-zA-Z0-9-]/g, "").slice(0, 64),
  }))
  .handler(async ({ data }) => {
    const { sb, actor, logAudit } = await onlineOrderAdmin(data.orderId);
    const { roleAtLeast } = await import("@/lib/staff-permissions");
    if (!roleAtLeast(actor.role, "manager")) return { ok: false as const, error: "Only a Manager or above can refund an order." };
    if (data.amount <= 0) return { ok: false as const, error: "Enter the refund amount." };

    const { data: order } = await sb
      .from("orders")
      .select("id, payment_status, provider_payment_id")
      .eq("id", data.orderId)
      .maybeSingle();
    if (!order) return { ok: false as const, error: "Order not found." };

    const viaRazorpay = data.viaRazorpay && order.payment_status === "paid" && Boolean(order.provider_payment_id);
    const method = viaRazorpay ? "razorpay" : "manual";
    const key = data.requestId ? `${order.id}:${data.requestId}` : null;

    const { data: reserved, error: reserveError } = await sb.rpc("reserve_refund", {
      p_order_id: order.id,
      p_amount: data.amount,
      p_method: method,
      p_note: data.note,
      p_created_by: actor.name,
      p_key: key as string,
    });
    if (reserveError) return { ok: false as const, error: "Could not record the refund. Please try again." };
    const slot = (Array.isArray(reserved) ? reserved[0] : reserved) as { refund_id: string | null; duplicate: boolean; error: string | null } | undefined;
    if (!slot || slot.error || !slot.refund_id) return { ok: false as const, error: slot?.error ?? "Could not record the refund. Please try again." };
    if (slot.duplicate) return { ok: true as const };

    let providerRefundId: string | null = null;
    if (viaRazorpay) {
      const { refundRazorpayPayment } = await import("@/lib/razorpay.server");
      const res = await refundRazorpayPayment(String(order.provider_payment_id), data.amount, {
        idempotencyKey: slot.refund_id,
        refundRowId: slot.refund_id,
      });
      if ("error" in res) {
        await sb.from("refunds").update({ status: "failed", note: `${data.note ? `${data.note} — ` : ""}Razorpay refused: ${res.error.slice(0, 150)}` } as never).eq("id", slot.refund_id);
        return { ok: false as const, error: res.error };
      }
      providerRefundId = res.refund.id;
      const { error: saveError } = await sb.from("refunds").update({ status: "recorded", provider_refund_id: providerRefundId } as never).eq("id", slot.refund_id);
      if (saveError) {
        return {
          ok: false as const,
          error: `Razorpay refunded ${data.amount} (refund ${providerRefundId}), but it could not be recorded here. Do not refund again — note this refund ID and contact support.`,
        };
      }
    }

    const { error: syncError } = await sb.rpc("sync_order_refund_total", { p_order_id: order.id });
    if (syncError) return { ok: false as const, error: "The refund was recorded, but its total needs staff review." };

    await sb.from("order_events").insert({
      order_id: order.id,
      status: "cancelled" as never,
      note: `Refund of ${data.amount} recorded (${method})${data.note ? ` — ${data.note}` : ""}`,
      created_by: actor.name,
    } as never);
    await logAudit(sb as never, actor, "order.refunded", "orders", order.id, { amount: data.amount, method, providerRefundId });

    const { notifyRefund } = await import("@/lib/notify.server");
    await notifyRefund(order.id, data.amount, method === "razorpay" ? "back to your original payment method" : "manually");
    return { ok: true as const };
  });

/** Clear a late-payment review only after staff records how it was handled. */
export const resolvePaymentReview = createServerFn({ method: "POST" })
  .inputValidator((data: { orderId: string; note: string }) => ({
    orderId: String(data?.orderId ?? ""),
    note: String(data?.note ?? "").trim().slice(0, 300),
  }))
  .handler(async ({ data }) => {
    const { sb, actor, logAudit } = await onlineOrderAdmin(data.orderId);
    if (data.note.length < 3) return { ok: false as const, error: "Add a short resolution note." };
    const { data: resolved, error } = await sb.rpc("resolve_payment_review", {
      p_order_id: data.orderId,
      p_note: data.note,
      p_actor: actor.name,
    });
    if (error) return { ok: false as const, error: error.message };
    if (!resolved) return { ok: false as const, error: "This payment review was already resolved." };
    await logAudit(sb as never, actor, "order.payment_review_resolved", "orders", data.orderId, { note: data.note });
    return { ok: true as const };
  });

/** Invoice PDF for staff, by order id. */
export const staffInvoice = createServerFn({ method: "POST" })
  .inputValidator((data: { orderId: string }) => ({ orderId: String(data?.orderId ?? "") }))
  .handler(async ({ data }) => {
    await onlineOrderAdmin(data.orderId);
    const { invoicePdfBase64 } = await import("@/lib/invoice.server");
    return invoicePdfBase64(data.orderId);
  });

/** Internal picking invoice with product photos and rack locations. */
export const staffPickingInvoice = createServerFn({ method: "POST" })
  .inputValidator((data: { orderId: string }) => ({ orderId: String(data?.orderId ?? "") }))
  .handler(async ({ data }) => {
    await onlineOrderAdmin(data.orderId);
    const { invoicePdfBase64 } = await import("@/lib/invoice.server");
    return invoicePdfBase64(data.orderId, true);
  });

/** Today's summary plus the last few messages the shop sent. */
export const dailySummaryPreview = createServerFn({ method: "POST" }).handler(async () => {
  const sb = await admin("reports");
  const { buildDailySummary } = await import("@/lib/notify.server");
  const summary = await buildDailySummary(new Date());
  const { data: recent } = await sb
    .from("notifications")
    .select("kind, recipient, status, error, created_at")
    .order("created_at", { ascending: false })
    .limit(12);
  const { whatsappConfigured } = await import("@/lib/whatsapp.server");
  return {
    ...summary,
    whatsappReady: whatsappConfigured(),
    recent: (recent ?? []).map((n) => ({
      kind: String(n.kind),
      recipient: String(n.recipient),
      status: String(n.status),
      error: n.error ?? null,
      createdAt: String(n.created_at),
    })),
  };
});

/** Send WhatsApp reminders for carts left behind a few hours ago (manual, no schedule). */
export const sendCartRemindersNow = createServerFn({ method: "POST" }).handler(async () => {
  await adminAs("reports");
  const { sendAbandonedCartReminders } = await import("@/lib/reminders.server");
  return sendAbandonedCartReminders();
});

/** Send due scooter service reminders (manual, no schedule). */
export const sendServiceRemindersNow = createServerFn({ method: "POST" }).handler(async () => {
  await adminAs("reports");
  const { sendServiceReminders } = await import("@/lib/vehicle-notify.server");
  return sendServiceReminders();
});

/** Send today's summary to the owner right now. */
export const sendSummaryNow = createServerFn({ method: "POST" }).handler(async () => {
  const { actor } = await adminAs("reports");
  const { sendDailySummary } = await import("@/lib/notify.server");
  const res = await sendDailySummary(new Date(), true);
  return { ok: true as const, day: res.day, by: actor.name };
});
