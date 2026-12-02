import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { SCOOTERS_UNAVAILABLE_MESSAGE } from "@/lib/vehicles";

const text = (v: unknown, max: number) => String(v ?? "").trim().slice(0, max);
const phone10 = (v: unknown) => String(v ?? "").replace(/\D/g, "").slice(-10);

export type StartBookingResult =
  | { error: string }
  | {
      bookingId: string;
      humanId: string;
      token: string;
      tokenAmount: number;
      razorpay: { keyId: string; orderId: string; amountPaise: number } | null;
    };

function bookingHumanId(): string {
  const d = new Date();
  const stamp = `${String(d.getFullYear()).slice(2)}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}`;
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `SCB-${stamp}-${rand}`;
}

/**
 * Create a booking. The token amount and the on-road price are read from the
 * database, never from the browser.
 */
export const startBooking = createServerFn({ method: "POST" })
  .inputValidator((data: { slug: string; name: string; phone: string; alternatePhone?: string; email?: string; address?: string; colour?: string }) => ({
    slug: text(data?.slug, 160),
    name: text(data?.name, 120),
    phone: phone10(data?.phone),
    alternatePhone: phone10(data?.alternatePhone),
    email: text(data?.email, 160),
    address: text(data?.address, 400),
    colour: text(data?.colour, 60),
  }))
  .handler(async ({ data }): Promise<StartBookingResult> => {
    const { scootersLiveServer } = await import("@/lib/shop-settings.server");
    if (!(await scootersLiveServer())) return { error: SCOOTERS_UNAVAILABLE_MESSAGE };
    if (!data.name || data.phone.length !== 10) return { error: "Please give your name and a 10-digit mobile number." };
    if (data.alternatePhone && !/^[6-9]\d{9}$/.test(data.alternatePhone)) return { error: "Enter a valid 10-digit alternate mobile number." };

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: product } = await supabaseAdmin
      .from("products")
      .select("id, name, status, product_kind, vehicle_specs(variant, registration_required), vehicle_pricing(ex_showroom, rto, insurance, accessories, subsidy, on_road, token_amount)")
      .eq("slug", data.slug)
      .maybeSingle();

    if (!product || product.product_kind !== "vehicle" || product.status !== "visible") {
      return { error: "This model is not available for booking right now." };
    }
    const priceRow = (Array.isArray(product.vehicle_pricing) ? product.vehicle_pricing[0] : product.vehicle_pricing) as
      | Record<string, number>
      | null;
    const specRow = (Array.isArray(product.vehicle_specs) ? product.vehicle_specs[0] : product.vehicle_specs) as
      | { variant?: string | null; registration_required?: boolean }
      | null;
    const onRoad = Number(priceRow?.['on_road'] ?? 0);
    if (!priceRow || onRoad <= 0) return { error: "The price for this model is not published yet. Please call the shop." };

    const tokenAmount = Math.min(Math.max(Number(priceRow['token_amount'] ?? 0), 0), onRoad);
    const { currentUserId } = await import("@/lib/auth.server");
    const userId = await currentUserId();

    const humanId = bookingHumanId();
    const { data: booking, error } = await supabaseAdmin
      .from("vehicle_bookings")
      .insert({
        human_id: humanId,
        product_id: product.id,
        profile_id: userId ?? null,
        customer_name: data.name,
        phone: data.phone,
        alternate_phone: data.alternatePhone || null,
        email: data.email || null,
        address: data.address || null,
        colour: data.colour || null,
        variant: specRow?.variant ?? null,
        price_breakdown: {
          exShowroom: Number(priceRow['ex_showroom'] ?? 0),
          rto: specRow?.registration_required === false ? 0 : Number(priceRow['rto'] ?? 0),
          insurance: Number(priceRow['insurance'] ?? 0),
          accessories: Number(priceRow['accessories'] ?? 0),
          subsidy: Number(priceRow['subsidy'] ?? 0),
        },
        on_road_total: onRoad,
        token_amount: tokenAmount,
        balance_due: Math.max(0, onRoad - tokenAmount),
      } as never)
      .select("id, public_token")
      .single();
    if (error || !booking) return { error: "Could not start the booking. Please try again." };

    await supabaseAdmin.from("booking_events").insert({ booking_id: booking.id, status: "booked", note: "Booking started", created_by: "customer" } as never);

    const { createRazorpayOrder, razorpayKeys } = await import("@/lib/razorpay.server");
    if (!razorpayKeys().configured || tokenAmount <= 0) {
      // Online payment is not switched on: hold the booking and let the shop collect the token.
      const { notifyBookingPlaced } = await import("@/lib/vehicle-notify.server");
      await notifyBookingPlaced(booking.id);
      return { bookingId: booking.id, humanId, token: String(booking.public_token), tokenAmount, razorpay: null };
    }

    const created = await createRazorpayOrder({
      amountRupees: tokenAmount,
      receipt: humanId,
      notes: { booking_id: booking.id, human_id: humanId },
    });
    if ("error" in created) return { error: created.error };

    const { error: linkError } = await supabaseAdmin
      .from("vehicle_bookings")
      .update({ provider_order_id: created.order.id, payment_provider: "razorpay" })
      .eq("id", booking.id);
    // Without this link the payment could not be matched back to the booking, so stop before the customer pays.
    if (linkError) return { error: "Could not start the payment. Please try again." };

    return {
      bookingId: booking.id,
      humanId,
      token: String(booking.public_token),
      tokenAmount,
      razorpay: { keyId: razorpayKeys().keyId, orderId: created.order.id, amountPaise: Math.round(tokenAmount * 100) },
    };
  });

/** Verify the token payment handed back by Razorpay. */
export const verifyBookingPayment = createServerFn({ method: "POST" })
  .inputValidator((data: { bookingId: string; razorpayOrderId: string; paymentId: string; signature: string }) => ({
    bookingId: String(data?.bookingId ?? ""),
    razorpayOrderId: String(data?.razorpayOrderId ?? ""),
    paymentId: String(data?.paymentId ?? ""),
    signature: String(data?.signature ?? ""),
  }))
  .handler(async ({ data }): Promise<{ paid: boolean; error?: string }> => {
    if (!/^[0-9a-f-]{36}$/i.test(data.bookingId)) return { paid: false, error: "Unknown booking." };
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: booking } = await supabaseAdmin
      .from("vehicle_bookings")
      .select("id, provider_order_id, payment_status")
      .eq("id", data.bookingId)
      .maybeSingle();
    if (!booking) return { paid: false, error: "Unknown booking." };
    if (booking.payment_status === "paid") return { paid: true };
    if (booking.provider_order_id !== data.razorpayOrderId) return { paid: false, error: "Payment does not match this booking." };

    const { verifyCheckoutSignature } = await import("@/lib/razorpay.server");
    if (!verifyCheckoutSignature(data.razorpayOrderId, data.paymentId, data.signature)) {
      return { paid: false, error: "We could not verify this payment. If money was taken it will be confirmed shortly." };
    }

    const { data: markedPaid, error: markError } = await supabaseAdmin.rpc("mark_booking_paid", {
      p_booking_id: data.bookingId,
      p_payment_id: data.paymentId,
    });
    if (markError) return { paid: false, error: "Payment was received, but this booking needs staff review." };
    if (!markedPaid) {
      const { data: latest } = await supabaseAdmin
        .from("vehicle_bookings")
        .select("payment_status, needs_payment_review")
        .eq("id", data.bookingId)
        .maybeSingle();
      if (latest?.payment_status === "paid") return { paid: true };
      return { paid: false, error: latest?.needs_payment_review ? "Your payment needs staff review. Please do not pay again." : "We are still confirming this payment." };
    }

    const { notifyBookingPlaced } = await import("@/lib/vehicle-notify.server");
    await notifyBookingPlaced(data.bookingId);
    return { paid: true };
  });

/** Read-only reconciliation state after Razorpay returns to the browser. */
export const bookingPaymentState = createServerFn({ method: "POST" })
  .inputValidator((data: { bookingId: string; token: string }) => ({ bookingId: String(data?.bookingId ?? ""), token: String(data?.token ?? "") }))
  .handler(async ({ data }) => {
    const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    if (!uuid.test(data.bookingId) || !uuid.test(data.token)) return { status: "unknown" as const };
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    // The caller must hold the booking's secret link token returned when it was created.
    const { data: row } = await supabaseAdmin
      .from("vehicle_bookings")
      .select("payment_status, human_id, public_token, token_amount, needs_payment_review")
      .eq("id", data.bookingId)
      .eq("public_token", data.token)
      .maybeSingle();
    if (!row) return { status: "unknown" as const };
    return {
      status: String(row.payment_status),
      humanId: String(row.human_id),
      token: String(row.public_token),
      tokenAmount: Number(row.token_amount ?? 0),
      needsReview: Boolean(row.needs_payment_review),
    };
  });

export type BookingView = {
  humanId: string;
  modelName: string;
  modelSlug: string;
  colour: string | null;
  variant: string | null;
  status: string;
  paymentStatus: string;
  onRoadTotal: number;
  tokenAmount: number;
  balanceDue: number;
  priceBreakdown: Record<string, number>;
  expectedDelivery: string | null;
  createdAt: string;
  events: { status: string; note: string | null; at: string }[];
};

export type CustomerBooking = {
  humanId: string;
  modelName: string;
  status: string;
  tokenAmount: number;
  balanceDue: number;
  token: string;
};

/** Scooter bookings belonging to the signed-in customer, newest first. */
export const bookingsByUser = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<CustomerBooking[]> => {
    const { data: rows, error } = await context.supabase
      .from("vehicle_bookings")
      .select("human_id, status, token_amount, balance_due, public_token, products(name)")
      .eq("profile_id", context.userId)
      .order("created_at", { ascending: false })
      .limit(50);
    if (error) throw error;
    return (rows ?? []).map((row) => {
      const product = (Array.isArray(row.products) ? row.products[0] : row.products) as { name?: string | null } | null;
      return {
        humanId: String(row.human_id),
        modelName: product?.name ?? "Electric scooter",
        status: String(row.status),
        tokenAmount: Number(row.token_amount),
        balanceDue: Number(row.balance_due),
        token: String(row.public_token),
      };
    });
  });

/** Follow a booking with the link the customer was given. */
export const bookingByToken = createServerFn({ method: "POST" })
  .inputValidator((data: { token: string }) => ({ token: String(data?.token ?? "") }))
  .handler(async ({ data }): Promise<BookingView | null> => {
    if (!/^[0-9a-f-]{36}$/i.test(data.token)) return null;
    const { publicClient } = await import("@/lib/supabase-public.server");
    const { data: rows } = await publicClient().rpc("booking_by_token", { p_token: data.token });
    const row = (Array.isArray(rows) ? rows[0] : rows) as Record<string, any> | undefined;
    if (!row) return null;
    return {
      humanId: String(row['human_id']),
      modelName: String(row['model_name']),
      modelSlug: String(row['model_slug']),
      colour: row['colour'] ?? null,
      variant: row['variant'] ?? null,
      status: String(row['status']),
      paymentStatus: String(row['payment_status']),
      onRoadTotal: Number(row['on_road_total'] ?? 0),
      tokenAmount: Number(row['token_amount'] ?? 0),
      balanceDue: Number(row['balance_due'] ?? 0),
      priceBreakdown: (row['price_breakdown'] ?? {}) as Record<string, number>,
      expectedDelivery: row['expected_delivery'] ?? null,
      createdAt: String(row['created_at']),
      events: ((row['events'] ?? []) as Record<string, any>[]).map((e) => ({
        status: String(e['status']),
        note: e['note'] ?? null,
        at: String(e['at']),
      })),
    };
  });
