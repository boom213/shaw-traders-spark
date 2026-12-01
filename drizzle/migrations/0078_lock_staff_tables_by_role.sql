CREATE OR REPLACE FUNCTION public.has_min_staff_role(_user_id uuid, _min public.staff_role)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.staff_roles sr
    WHERE sr.profile_id = _user_id
      AND (CASE sr.role WHEN 'online_sales' THEN 0 WHEN 'staff' THEN 1 WHEN 'manager' THEN 2 WHEN 'owner' THEN 3 WHEN 'super_admin' THEN 4 END)
       >= (CASE _min WHEN 'online_sales' THEN 0 WHEN 'staff' THEN 1 WHEN 'manager' THEN 2 WHEN 'owner' THEN 3 WHEN 'super_admin' THEN 4 END)
  )
$$;
REVOKE EXECUTE ON FUNCTION public.has_min_staff_role(uuid, public.staff_role) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.has_min_staff_role(uuid, public.staff_role) TO authenticated, service_role;

DO $$
DECLARE r record;
BEGIN
  FOR r IN SELECT c.relname FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace
           WHERE n.nspname = 'public' AND c.relkind IN ('r','p') LOOP
    EXECUTE format('REVOKE INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER ON public.%I FROM anon', r.relname);
    IF r.relname NOT IN ('profiles','addresses','user_lists') THEN
      EXECUTE format('REVOKE INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER ON public.%I FROM authenticated', r.relname);
    END IF;
  END LOOP;
END $$;

GRANT INSERT ON public.reviews TO authenticated;
GRANT INSERT, UPDATE ON public.trade_applications TO authenticated;

DROP POLICY IF EXISTS "Staff write audit" ON public.audit_log;
DROP POLICY IF EXISTS "staff add notes" ON public.trade_internal_notes;

DROP POLICY IF EXISTS "Staff read audit" ON public.audit_log;
CREATE POLICY "Owners read audit" ON public.audit_log FOR SELECT TO authenticated USING (public.has_min_staff_role(auth.uid(), 'owner'));

DROP POLICY IF EXISTS "Staff read refunds" ON public.refunds;
CREATE POLICY "Managers read refunds" ON public.refunds FOR SELECT TO authenticated USING (public.has_min_staff_role(auth.uid(), 'manager'));

DROP POLICY IF EXISTS "Staff can read counter sales" ON public.counter_sales;
CREATE POLICY "Managers read counter sales" ON public.counter_sales FOR SELECT TO authenticated USING (public.has_min_staff_role(auth.uid(), 'manager'));

DROP POLICY IF EXISTS "Staff can read counter sale payments" ON public.counter_sale_payments;
CREATE POLICY "Managers read counter sale payments" ON public.counter_sale_payments FOR SELECT TO authenticated USING (public.has_min_staff_role(auth.uid(), 'manager'));

DROP POLICY IF EXISTS "Staff can read vendor payments" ON public.vendor_payments;
CREATE POLICY "Managers read vendor payments" ON public.vendor_payments FOR SELECT TO authenticated USING (public.has_min_staff_role(auth.uid(), 'manager'));

DROP POLICY IF EXISTS "Staff can read QR vendors" ON public.qr_vendors;
CREATE POLICY "Managers read QR vendors" ON public.qr_vendors FOR SELECT TO authenticated USING (public.has_min_staff_role(auth.uid(), 'manager'));

DROP POLICY IF EXISTS "Staff read booking receipts" ON public.booking_receipts;
CREATE POLICY "Managers read booking receipts" ON public.booking_receipts FOR SELECT TO authenticated USING (public.has_min_staff_role(auth.uid(), 'manager'));

DROP POLICY IF EXISTS "Staff read daily summaries" ON public.daily_summaries;
CREATE POLICY "Managers read daily summaries" ON public.daily_summaries FOR SELECT TO authenticated USING (public.has_min_staff_role(auth.uid(), 'manager'));

DROP POLICY IF EXISTS "Staff read notifications" ON public.notifications;
CREATE POLICY "Managers read notifications" ON public.notifications FOR SELECT TO authenticated USING (public.has_min_staff_role(auth.uid(), 'manager'));

DROP POLICY IF EXISTS "Staff can read error log" ON public.error_log;
CREATE POLICY "Managers read error log" ON public.error_log FOR SELECT TO authenticated USING (public.has_min_staff_role(auth.uid(), 'manager'));

DROP POLICY IF EXISTS "Staff can read health alerts" ON public.health_alerts;
CREATE POLICY "Managers read health alerts" ON public.health_alerts FOR SELECT TO authenticated USING (public.has_min_staff_role(auth.uid(), 'manager'));

DROP POLICY IF EXISTS "Staff can read outreach contacts" ON public.outreach_contacts;
CREATE POLICY "Staff read outreach contacts" ON public.outreach_contacts FOR SELECT TO authenticated USING (public.has_min_staff_role(auth.uid(), 'staff'));
DROP POLICY IF EXISTS "Staff can read outreach lists" ON public.outreach_lists;
CREATE POLICY "Staff read outreach lists" ON public.outreach_lists FOR SELECT TO authenticated USING (public.has_min_staff_role(auth.uid(), 'staff'));

DROP POLICY IF EXISTS "Applicant reads own application" ON public.trade_applications;
CREATE POLICY "Applicant reads own application" ON public.trade_applications FOR SELECT TO authenticated USING (profile_id = auth.uid() OR public.has_min_staff_role(auth.uid(), 'owner'));

DROP POLICY IF EXISTS "staff read notes" ON public.trade_internal_notes;
CREATE POLICY "Owners read notes" ON public.trade_internal_notes FOR SELECT TO authenticated USING (public.has_min_staff_role(auth.uid(), 'owner'));

DROP POLICY IF EXISTS "own or staff read checks" ON public.trade_doc_checks;
CREATE POLICY "own or owner read checks" ON public.trade_doc_checks FOR SELECT TO authenticated USING (profile_id = auth.uid() OR public.has_min_staff_role(auth.uid(), 'owner'));

DROP POLICY IF EXISTS "Customer reads own ledger" ON public.trade_ledger;
DROP POLICY IF EXISTS "Managers read ledger" ON public.trade_ledger;
CREATE POLICY "Customer or manager reads ledger" ON public.trade_ledger FOR SELECT TO authenticated USING (profile_id = auth.uid() OR public.has_min_staff_role(auth.uid(), 'manager'));