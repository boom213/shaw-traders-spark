CREATE OR REPLACE FUNCTION public.can_read_finance_row(_user_id uuid, _row_date date, _min public.staff_role DEFAULT 'manager')
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT public.has_min_staff_role(_user_id, 'super_admin')
      OR (public.has_min_staff_role(_user_id, _min)
          AND _row_date >= ((now() AT TIME ZONE 'Asia/Kolkata')::date - 29))
$$;
REVOKE EXECUTE ON FUNCTION public.can_read_finance_row(uuid, date, public.staff_role) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.can_read_finance_row(uuid, date, public.staff_role) TO authenticated, service_role;

DROP POLICY IF EXISTS "Managers read refunds" ON public.refunds;
CREATE POLICY "Managers read recent refunds" ON public.refunds FOR SELECT TO authenticated
  USING (public.can_read_finance_row(auth.uid(), (created_at AT TIME ZONE 'Asia/Kolkata')::date, 'manager'));

DROP POLICY IF EXISTS "Managers read counter sales" ON public.counter_sales;
CREATE POLICY "Managers read recent counter sales" ON public.counter_sales FOR SELECT TO authenticated
  USING (public.can_read_finance_row(auth.uid(), (created_at AT TIME ZONE 'Asia/Kolkata')::date, 'manager'));

DROP POLICY IF EXISTS "Managers read counter sale payments" ON public.counter_sale_payments;
CREATE POLICY "Managers read recent counter sale payments" ON public.counter_sale_payments FOR SELECT TO authenticated
  USING (public.can_read_finance_row(auth.uid(), received_on, 'manager'));

DROP POLICY IF EXISTS "Managers read vendor payments" ON public.vendor_payments;
CREATE POLICY "Managers read recent vendor payments" ON public.vendor_payments FOR SELECT TO authenticated
  USING (public.can_read_finance_row(auth.uid(), paid_on, 'manager'));

DROP POLICY IF EXISTS "Managers can read supplier ledger" ON public.supplier_ledger;
CREATE POLICY "Managers read recent supplier ledger" ON public.supplier_ledger FOR SELECT TO authenticated
  USING (public.can_read_finance_row(auth.uid(), entry_date, 'manager'));

DROP POLICY IF EXISTS "Managers read booking receipts" ON public.booking_receipts;
CREATE POLICY "Managers read recent booking receipts" ON public.booking_receipts FOR SELECT TO authenticated
  USING (public.can_read_finance_row(auth.uid(), (created_at AT TIME ZONE 'Asia/Kolkata')::date, 'manager'));

DROP POLICY IF EXISTS "Managers read daily summaries" ON public.daily_summaries;
CREATE POLICY "Managers read recent daily summaries" ON public.daily_summaries FOR SELECT TO authenticated
  USING (public.can_read_finance_row(auth.uid(), day, 'manager'));

DROP POLICY IF EXISTS "Customer or manager reads ledger" ON public.trade_ledger;
CREATE POLICY "Customer or manager reads recent ledger" ON public.trade_ledger FOR SELECT TO authenticated
  USING (profile_id = auth.uid() OR public.can_read_finance_row(auth.uid(), (created_at AT TIME ZONE 'Asia/Kolkata')::date, 'manager'));