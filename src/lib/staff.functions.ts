import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const WINDOW_MINUTES = 15;
const MAX_FAILURES = 5;

const clean = (v: unknown) => String(v ?? "").trim();
const lower = (v: unknown) => clean(v).toLowerCase();

export type StaffRoleName = "super_admin" | "owner" | "manager" | "staff" | "online_sales";

export type StaffMember = {
  profileId: string;
  name: string;
  email: string;
  role: StaffRoleName;
  since: string;
  isYou: boolean;
  locked: boolean;
};

export type StaffListInput = {
  q: string;
  role: "all" | StaffRoleName;
  sort: "newest" | "oldest" | "name";
  page: number;
  pageSize: number;
};

export type AuditGroup =
  | "all"
  | "staff"
  | "catalogue"
  | "orders"
  | "trade"
  | "vendors"
  | "vehicles"
  | "content"
  | "settings"
  | "reviews"
  | "bookings"
  | "counter-sales";

export type AuditDateRange = "all" | "7d" | "30d" | "90d";

export type AuditItem = {
  id: string;
  actor: string;
  action: string;
  entity: string;
  at: string;
};

const staffInviteSchema = z.object({
  email: z.string().trim().toLowerCase().email().max(255),
  name: z.string().trim().min(2).max(100),
  role: z.enum(["online_sales", "staff", "manager"]),
});

const ownerPromotionSchema = z.object({ profileId: z.string().uuid() });
const staffRoleChangeSchema = z.object({
  profileId: z.string().uuid(),
  role: z.enum(["online_sales", "staff", "manager"]),
});

const staffListSchema = z.object({
  q: z.string().trim().max(100).default(""),
  role: z.enum(["all", "super_admin", "owner", "manager", "staff", "online_sales"]).default("all"),
  sort: z.enum(["newest", "oldest", "name"]).default("newest"),
  page: z.number().int().min(0).default(0),
  pageSize: z.number().int().min(1).max(50).default(8),
});

const auditListSchema = z.object({
  q: z.string().trim().max(100).default(""),
  entityGroup: z.enum(["all", "staff", "catalogue", "orders", "trade", "vendors", "vehicles", "content", "settings", "reviews", "bookings", "counter-sales"]).default("all"),
  dateRange: z.enum(["all", "7d", "30d", "90d"]).default("all"),
  page: z.number().int().min(0).default(0),
  pageSize: z.number().int().min(1).max(50).default(8),
});

const AUDIT_PREFIXES: Record<Exclude<AuditGroup, "all">, string[]> = {
  staff: ["staff."],
  catalogue: ["products.", "product_brands.", "categories.", "catalogue."],
  orders: ["order."],
  trade: ["trade."],
  vendors: ["vendor."],
  vehicles: ["vehicle.", "service."],
  content: ["about_photo.", "hero."],
  settings: ["settings."],
  reviews: ["review.", "enquiry.", "customer."],
  bookings: ["booking.", "test_ride."],
  "counter-sales": ["counter_sale."],
};

const STAFF_ROLE_RANK: Record<StaffRoleName, number> = { super_admin: 0, owner: 1, manager: 2, staff: 3, online_sales: 4 };

export function prepareStaffPage(members: StaffMember[], input: StaffListInput) {
  const best = new Map<string, StaffMember>();
  for (const member of members) {
    const current = best.get(member.profileId);
    if (!current || STAFF_ROLE_RANK[member.role] < STAFF_ROLE_RANK[current.role]) best.set(member.profileId, member);
  }
  const term = input.q.trim().toLocaleLowerCase();
  const filtered = [...best.values()].filter((member) => {
    const matchesTerm = !term || member.name.toLocaleLowerCase().includes(term) || member.email.toLocaleLowerCase().includes(term);
    return matchesTerm && (input.role === "all" || member.role === input.role);
  });
  filtered.sort((a, b) => {
    if (input.sort === "name") return a.name.localeCompare(b.name);
    const dateOrder = new Date(a.since).getTime() - new Date(b.since).getTime();
    return input.sort === "oldest" ? dateOrder : -dateOrder;
  });
  const from = input.page * input.pageSize;
  return { items: filtered.slice(from, from + input.pageSize), total: filtered.length };
}

/** Who is signed in to the manager panel on this request. */
export const staffSession = createServerFn({ method: "POST" }).handler(async () => {
  const { staffContext } = await import("@/lib/staff.server");
  const ctx = await staffContext();
  return ctx
    ? {
        signedIn: true as const,
        name: ctx.name,
        email: ctx.email,
        role: ctx.role,
        superAdmin: ctx.role === "super_admin",
      }
    : { signedIn: false as const };
});

type AdminClient = Awaited<ReturnType<typeof adminClient>>;

/** Minutes until another attempt is allowed, or 0 when the email is not locked. */
async function staffLockMinutes(sb: AdminClient, email: string): Promise<number> {
  const since = new Date(Date.now() - WINDOW_MINUTES * 60_000).toISOString();
  const { data: rows } = await sb
    .from("auth_attempts")
    .select("ok, created_at")
    .eq("identifier", email)
    .eq("kind", "staff_signin")
    .gte("created_at", since)
    .order("created_at", { ascending: false })
    .limit(20);
  const failures = (rows ?? []).filter((r) => !r.ok);
  if (failures.length < MAX_FAILURES) return 0;
  const newest = new Date(String(failures[0]?.created_at ?? Date.now())).getTime();
  return Math.max(1, Math.ceil((newest + WINDOW_MINUTES * 60_000 - Date.now()) / 60_000));
}

/** Rate limit: five failed sign-ins per email per 15 minutes. */
export const staffSignInAllowed = createServerFn({ method: "POST" })
  .inputValidator((data: { email: string }) => ({ email: lower(data?.email) }))
  .handler(async ({ data }) => {
    if (!data.email) return { allowed: false as const, waitMinutes: 0 };
    const waitMinutes = await staffLockMinutes(await adminClient(), data.email);
    return waitMinutes ? { allowed: false as const, waitMinutes } : { allowed: true as const, waitMinutes: 0 };
  });

/**
 * Staff password sign-in, checked on the server so the attempt log reflects
 * the real outcome and callers cannot write or clear attempt records.
 */
export const staffPasswordSignIn = createServerFn({ method: "POST" })
  .inputValidator((data: { email: string; password: string }) => ({
    email: lower(data?.email).slice(0, 255),
    password: String(data?.password ?? "").slice(0, 200),
  }))
  .handler(async ({ data }): Promise<
    | { ok: true; accessToken: string; refreshToken: string }
    | { ok: false; waitMinutes: number; error: string }
  > => {
    if (!data.email || !data.password) return { ok: false, waitMinutes: 0, error: "Enter your staff email and password." };
    const sb = await adminClient();
    const waitMinutes = await staffLockMinutes(sb, data.email);
    if (waitMinutes) {
      return { ok: false, waitMinutes, error: `Too many failed attempts. Try again in about ${waitMinutes} minute(s).` };
    }

    const { publicClient } = await import("@/lib/supabase-public.server");
    const { data: signed, error } = await publicClient().auth.signInWithPassword({ email: data.email, password: data.password });
    const ok = !error && Boolean(signed.session);
    await sb.from("auth_attempts").insert({ identifier: data.email, kind: "staff_signin", ok });
    if (!ok || !signed.session) {
      return { ok: false, waitMinutes: 0, error: "That email and password do not match a staff account." };
    }
    await sb.from("auth_attempts").delete().eq("identifier", data.email).eq("kind", "staff_signin").eq("ok", false);
    return { ok: true, accessToken: signed.session.access_token, refreshToken: signed.session.refresh_token };
  });

async function adminClient() {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  return supabaseAdmin;
}

async function ensureProfile(sb: AdminClient, id: string, name: string, email: string) {
  const { error } = await sb.from("profiles").upsert({ id, full_name: name, email } as never);
  return error;
}

/**
 * A permanent super admin opening their account for the first time. Only
 * addresses on the SUPER_ADMIN_EMAILS allowlist can use this. The account is
 * created unconfirmed and a confirmation email is sent; super admin access is
 * granted only after the owner of that mailbox confirms and signs in.
 */
export const claimSuperAdmin = createServerFn({ method: "POST" })
  .inputValidator((data: { email: string; password: string; name: string }) => ({
    email: lower(data?.email).slice(0, 255),
    password: String(data?.password ?? "").slice(0, 200),
    name: clean(data?.name).slice(0, 100),
  }))
  .handler(async ({ data }): Promise<{ error: string } | { ok: true; confirmEmail: true }> => {
    const { isSuperAdminEmail } = await import("@/lib/staff.server");
    if (!isSuperAdminEmail(data.email)) {
      return { error: "This email is not allowed to open the manager panel." };
    }
    if (data.password.length < 8) return { error: "Use a password of at least 8 characters." };
    if (data.name.length < 2) return { error: "Enter your name." };

    const { getRequestHeader } = await import("@tanstack/react-start/server");
    const { publicClient } = await import("@/lib/supabase-public.server");
    const { trustedSiteOrigin } = await import("@/lib/site-origin");
    const origin = trustedSiteOrigin(getRequestHeader("origin"), String(process.env['PUBLIC_SITE_URL'] ?? ""));
    const { data: created, error } = await publicClient().auth.signUp({
      email: data.email,
      password: data.password,
      options: {
        data: { full_name: data.name },
        emailRedirectTo: `${origin}/manage-login`,
      },
    });
    if (error) {
      return { error: /already/i.test(error.message) ? "You already have an account — sign in with your password." : "Could not create the account. Please try again." };
    }
    // Never activate an account that skipped mailbox confirmation.
    if (created.session) {
      const sb = await adminClient();
      if (created.user) await sb.auth.admin.deleteUser(created.user.id);
      return { error: "Email confirmation must be switched on before a super admin account can be opened." };
    }
    return { ok: true as const, confirmEmail: true as const };
  });

/** Everyone with access to the manager panel, deduplicated before filtering and paging. */
export const listStaff = createServerFn({ method: "POST" })
  .inputValidator((data: StaffListInput) => staffListSchema.parse(data))
  .handler(async ({ data }): Promise<{ items: StaffMember[]; total: number }> => {
  const { requireStaff } = await import("@/lib/staff.server");
  const me = await requireStaff({ capability: "staff.team" });
  const sb = await adminClient();
  const { data: rows } = await sb
    .from("staff_roles")
    .select("profile_id, role, created_at, profiles(full_name, email)")
    .order("created_at");

  const candidates: StaffMember[] = [];
  for (const r of rows ?? []) {
    const p = (r as { profiles?: { full_name: string | null; email: string | null } | null }).profiles;
    const role = r.role as StaffRoleName;
    const entry: StaffMember = {
      profileId: String(r.profile_id),
      name: p?.full_name ?? "Staff member",
      email: p?.email ?? "",
      role,
      since: String(r.created_at),
      isYou: r.profile_id === me.userId,
      // Owners manage only lower roles; Owner and super admin accounts stay with the super admin.
      locked: role === "super_admin" || (me.role !== "super_admin" && role === "owner"),
    };
    candidates.push(entry);
  }
  return prepareStaffPage(candidates, data);
});

/** A super admin invites someone and receives a one-time password to pass on. */
export const inviteStaff = createServerFn({ method: "POST" })
  .inputValidator((data: { email: string; name: string; role: string }) => staffInviteSchema.parse(data))
  .handler(async ({ data }) => {
    const { requireStaff, logAudit, isSuperAdminEmail } = await import("@/lib/staff.server");
    const me = await requireStaff({ capability: "staff.team" });
    if (!data.email.includes("@")) return { error: "Enter a valid email address." };
    if (data.name.length < 2) return { error: "Enter their name." };
    if (isSuperAdminEmail(data.email)) {
      return { error: "That address is already a permanent super admin." };
    }

    const sb = await adminClient();
    const tempPassword = `Shaw-${Math.random().toString(36).slice(2, 8)}${Math.floor(Math.random() * 90 + 10)}`;

    let userId: string | null = null;
    const { data: created, error } = await sb.auth.admin.createUser({
      email: data.email,
      password: tempPassword,
      email_confirm: true,
      user_metadata: { full_name: data.name },
    });
    if (created?.user) {
      userId = created.user.id;
    } else if (error && /already/i.test(error.message)) {
      const { data: list } = await sb.auth.admin.listUsers({ page: 1, perPage: 1000 });
      userId = list.users.find((u) => (u.email ?? "").toLowerCase() === data.email)?.id ?? null;
    }
    if (!userId) return { error: error?.message ?? "Could not create that account." };
    if (me.role !== "super_admin") {
      const { data: existing, error: existingError } = await sb.from("staff_roles").select("role").eq("profile_id", userId);
      if (existingError) return { error: existingError.message };
      if ((existing ?? []).some((entry) => entry.role === "owner" || entry.role === "super_admin")) {
        return { error: "Only a super admin can change an Owner's access." };
      }
    }

    const profileError = await ensureProfile(sb, userId, data.name, data.email);
    if (profileError) return { error: profileError.message };
    // Clear old roles first; if that fails, stop so the person never ends up holding two roles.
    const { error: clearError } = await sb.from("staff_roles").delete().eq("profile_id", userId);
    if (clearError) return { error: clearError.message };
    const { error: roleError } = await sb
      .from("staff_roles")
      .upsert({ profile_id: userId, role: data.role }, { onConflict: "profile_id,role" });
    if (roleError) return { error: roleError.message };

    await logAudit(sb as never, me, "staff.invited", "staff_roles", userId, { email: data.email, role: data.role });
    return {
      ok: true as const,
      tempPassword: created?.user ? tempPassword : null,
    };
  });

/** A super admin deliberately promotes an existing staff member to Owner. */
export const grantOwnerAccess = createServerFn({ method: "POST" })
  .inputValidator((data: { profileId: string }) => ownerPromotionSchema.parse(data))
  .handler(async ({ data }) => {
    const { requireStaff, logAudit } = await import("@/lib/staff.server");
    const me = await requireStaff({ superAdmin: true });
    if (data.profileId === me.userId) return { error: "You cannot change your own access." };

    const sb = await adminClient();
    const { data: person } = await sb
      .from("staff_roles")
      .select("role, profiles(full_name, email)")
      .eq("profile_id", data.profileId);
    if (!person?.length) return { error: "That person does not currently have staff access." };
    if (person.some((entry) => entry.role === "super_admin")) {
      return { error: "Super admin access cannot be changed here." };
    }
    if (person.some((entry) => entry.role === "owner")) return { error: "That person is already an Owner." };

    const { error } = await sb.rpc("grant_staff_owner", { p_profile_id: data.profileId });
    if (error) return { error: error.message };

    const profile = (person[0] as { profiles?: { full_name: string | null; email: string | null } | null }).profiles;
    await logAudit(sb as never, me, "staff.owner_granted", "staff_roles", data.profileId, {
      email: profile?.email ?? "",
      previousRoles: person.map((entry) => entry.role),
      role: "owner",
    });
    return { ok: true as const };
  });

/** A super admin moves an eligible account between the lower-tier roles. */
export const changeStaffRole = createServerFn({ method: "POST" })
  .inputValidator((data: { profileId: string; role: "online_sales" | "staff" | "manager" }) => staffRoleChangeSchema.parse(data))
  .handler(async ({ data }) => {
    const { requireStaff, logAudit } = await import("@/lib/staff.server");
    const me = await requireStaff({ capability: "staff.team" });
    if (data.profileId === me.userId) return { error: "You cannot change your own access." };

    const sb = await adminClient();
    const { data: person } = await sb
      .from("staff_roles")
      .select("role, profiles(full_name, email)")
      .eq("profile_id", data.profileId);
    if (!person?.length) return { error: "That person does not currently have staff access." };
    if (person.some((entry) => entry.role === "super_admin")) {
      return { error: "Super admin access cannot be changed here." };
    }
    if (person.some((entry) => entry.role === "owner")) {
      return { error: "Owner access cannot be changed here." };
    }
    const currentRole = person[0]?.role;
    if (currentRole === data.role) return { ok: true as const };

    const { error: clearError } = await sb.from("staff_roles").delete().eq("profile_id", data.profileId);
    if (clearError) return { error: clearError.message };
    const { error } = await sb
      .from("staff_roles")
      .upsert({ profile_id: data.profileId, role: data.role }, { onConflict: "profile_id,role" });
    if (error) return { error: error.message };

    const profile = (person[0] as { profiles?: { full_name: string | null; email: string | null } | null }).profiles;
    await logAudit(sb as never, me, "staff.role_changed", "staff_roles", data.profileId, {
      email: profile?.email ?? "",
      fromRole: currentRole,
      toRole: data.role,
    });
    return { ok: true as const };
  });

/** A super admin removes someone's access. Super admins cannot be removed. */
export const revokeStaff = createServerFn({ method: "POST" })
  .inputValidator((data: { profileId: string }) => ({ profileId: clean(data?.profileId) }))
  .handler(async ({ data }) => {
    const { requireStaff, logAudit, isSuperAdminEmail } = await import("@/lib/staff.server");
    const me = await requireStaff({ capability: "staff.team" });
    if (data.profileId === me.userId) return { error: "You cannot remove your own access." };

    const sb = await adminClient();
    const { data: roles } = await sb.from("staff_roles").select("role").eq("profile_id", data.profileId);
    if ((roles ?? []).some((r) => r.role === "super_admin")) {
      return { error: "Super admins cannot be removed." };
    }
    if (me.role !== "super_admin" && (roles ?? []).some((r) => r.role === "owner")) {
      return { error: "Only a super admin can remove an Owner." };
    }
    const { data: person } = await sb.from("profiles").select("email").eq("id", data.profileId).maybeSingle();
    if (person?.email && isSuperAdminEmail(person.email)) {
      return { error: "Super admins cannot be removed." };
    }

    const { error } = await sb.from("staff_roles").delete().eq("profile_id", data.profileId);
    if (error) return { error: error.message };
    await logAudit(sb as never, me, "staff.revoked", "staff_roles", data.profileId, { removed: true });
    return { ok: true as const };
  });

/** Site-wide staff activity, filtered and paged independently from the staff list. */
export const recentAudit = createServerFn({ method: "POST" })
  .inputValidator((data: { q: string; entityGroup: AuditGroup; dateRange: AuditDateRange; page: number; pageSize: number }) => auditListSchema.parse(data))
  .handler(async ({ data }): Promise<{ items: AuditItem[]; total: number }> => {
  const { requireStaff } = await import("@/lib/staff.server");
  await requireStaff({ capability: "staff.manage" });
  const sb = await adminClient();
  const from = data.page * data.pageSize;
  let query = sb
    .from("audit_log")
    .select("id, actor, action, entity, entity_id, diff, created_at", { count: "exact" })
    .order("created_at", { ascending: false })
    .range(from, from + data.pageSize - 1);
  if (data.q) {
    const escaped = data.q.replace(/[,%()]/g, " ");
    query = query.or(`actor.ilike.%${escaped}%,action.ilike.%${escaped}%`);
  }
  if (data.entityGroup !== "all") {
    const prefixes = AUDIT_PREFIXES[data.entityGroup];
    query = query.or(prefixes.map((prefix) => `action.ilike.${prefix}%`).join(","));
  }
  if (data.dateRange !== "all") {
    const days = Number(data.dateRange.replace("d", ""));
    query = query.gte("created_at", new Date(Date.now() - days * 86_400_000).toISOString());
  }
  const { data: rows, count, error } = await query;
  if (error) throw new Error("Unable to load recent changes");
  return {
    items: (rows ?? []).map((r) => ({
      id: String(r.id),
      actor: r.actor ?? "Unknown",
      action: String(r.action),
      entity: r.entity ?? "",
      at: String(r.created_at),
    })),
    total: count ?? 0,
  };
});
