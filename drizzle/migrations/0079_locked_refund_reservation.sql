ALTER TABLE public.refunds ADD COLUMN IF NOT EXISTS idempotency_key text;
CREATE UNIQUE INDEX IF NOT EXISTS refunds_idempotency_key_unique ON public.refunds (idempotency_key) WHERE idempotency_key IS NOT NULL;
CREATE INDEX IF NOT EXISTS refunds_order_id_idx ON public.refunds (order_id);

CREATE OR REPLACE FUNCTION public.reserve_refund(
  p_order_id uuid, p_amount numeric, p_method text, p_note text, p_created_by text, p_key text
) RETURNS TABLE (refund_id uuid, duplicate boolean, error text)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_order public.orders%ROWTYPE;
  v_done numeric;
  v_existing uuid;
  v_id uuid;
BEGIN
  IF p_amount IS NULL OR p_amount <= 0 THEN
    RETURN QUERY SELECT NULL::uuid, false, 'Enter the refund amount.'::text; RETURN;
  END IF;
  SELECT * INTO v_order FROM public.orders WHERE id = p_order_id FOR UPDATE;
  IF NOT FOUND THEN RETURN QUERY SELECT NULL::uuid, false, 'Order not found.'::text; RETURN; END IF;

  IF p_key IS NOT NULL THEN
    SELECT id INTO v_existing FROM public.refunds WHERE idempotency_key = p_key;
    IF v_existing IS NOT NULL THEN RETURN QUERY SELECT v_existing, true, NULL::text; RETURN; END IF;
  END IF;

  SELECT COALESCE(sum(amount), 0) INTO v_done FROM public.refunds
  WHERE order_id = p_order_id AND status NOT IN ('failed', 'cancelled');

  IF v_done + p_amount > v_order.total + 0.01 THEN
    RETURN QUERY SELECT NULL::uuid, false, format('Only %s is left to refund on this order.', round(v_order.total - v_done, 2))::text; RETURN;
  END IF;

  INSERT INTO public.refunds (order_id, amount, method, provider_payment_id, status, note, created_by, idempotency_key)
  VALUES (p_order_id, p_amount, p_method, v_order.provider_payment_id,
          CASE WHEN p_method = 'razorpay' THEN 'pending' ELSE 'recorded' END,
          NULLIF(p_note, ''), p_created_by, p_key)
  RETURNING id INTO v_id;

  RETURN QUERY SELECT v_id, false, NULL::text;
END;
$$;
REVOKE EXECUTE ON FUNCTION public.reserve_refund(uuid, numeric, text, text, text, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.reserve_refund(uuid, numeric, text, text, text, text) TO service_role;