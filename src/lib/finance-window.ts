// Finance history window: every staff role below super_admin only sees the
// last FINANCE_HISTORY_DAYS days (India time, today included) of finance lists,
// ledgers, report totals and exports. Balances and single records are not clamped.
export const FINANCE_HISTORY_DAYS = 30;

export const FINANCE_HISTORY_NOTICE = "Showing the last 30 days. Older finance history is available to the super admin.";

export const indianToday = (now: Date = new Date()) =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit" }).format(now);

const shiftDate = (day: string, days: number) => new Date(Date.parse(`${day}T00:00:00Z`) + days * 86400000).toISOString().slice(0, 10);

/** IST date (YYYY-MM-DD) of today − (FINANCE_HISTORY_DAYS − 1). */
export function financeHistoryStart(now: Date = new Date()): string {
  return shiftDate(indianToday(now), -(FINANCE_HISTORY_DAYS - 1));
}

/** UTC ISO timestamp of IST midnight at the start of the window, for timestamptz columns. */
export function financeHistoryStartIso(now: Date = new Date()): string {
  return new Date(Date.parse(`${financeHistoryStart(now)}T00:00:00+05:30`)).toISOString();
}

export function isFinanceLimited(role: string | null | undefined): boolean {
  return role !== "super_admin";
}

export type FinanceRange = { from: string | null; to: string | null; limited: boolean; earliest: string | null; empty: boolean; clamped: boolean };

export function clampFinanceRange(role: string | null | undefined, from: string | null, to: string | null, now: Date = new Date()): FinanceRange {
  if (!isFinanceLimited(role)) return { from, to, limited: false, earliest: null, empty: false, clamped: false };
  const earliest = financeHistoryStart(now);
  const today = indianToday(now);
  const clamped = Boolean(from && from < earliest) || Boolean(to && to < earliest);
  const f = from && from > earliest ? from : earliest;
  const t = to && to < today ? to : today;
  if (t < f) return { from: earliest, to: shiftDate(earliest, -1), limited: true, earliest, empty: true, clamped: true };
  return { from: f, to: t, limited: true, earliest, empty: false, clamped };
}
