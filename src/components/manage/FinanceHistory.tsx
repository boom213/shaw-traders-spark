import { useRouteContext } from "@tanstack/react-router";
import { History } from "lucide-react";
import { FINANCE_HISTORY_NOTICE, financeHistoryStart, isFinanceLimited } from "@/lib/finance-window";

/** Earliest finance date the signed-in staff member may see, or null for super admin. The server enforces this; the UI only mirrors it. */
export function useFinanceHistoryStart(): string | null {
  const context = useRouteContext({ strict: false }) as { staff?: { role?: string } };
  const role = context.staff?.role;
  return role && isFinanceLimited(role) ? financeHistoryStart() : null;
}

export function FinanceHistoryNotice({ from }: { from: string | null | undefined }) {
  if (!from) return null;
  return <p className="flex items-center gap-2 text-xs text-muted-foreground"><History className="size-3.5 shrink-0" />{FINANCE_HISTORY_NOTICE}</p>;
}
