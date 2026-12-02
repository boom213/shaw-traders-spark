CREATE OR REPLACE FUNCTION public.set_order_gst(p_order_id uuid, p_enabled boolean, p_rate numeric)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $function$
DECLARE
  v_order public.orders%ROWTYPE;
  v_base numeric;
  v_tax numeric := 0;
  v_total numeric;
  v_gstin text;
BEGIN
  IF p_rate IS NULL OR p_rate < 0 OR p_rate > 40 THEN
    RAISE EXCEPTION 'GST rate must be between 0 and 40';
  END IF;
  SELECT * INTO v_order FROM public.orders WHERE id = p_order_id FOR UPDATE;
  IF NOT FOUND THEN RETURN false; END IF;
  IF EXISTS (SELECT 1 FROM public.counter_sales WHERE order_id = p_order_id) THEN
    RAISE EXCEPTION 'GST on counter sales is set when the sale is created';
  END IF;
  SELECT gstin INTO v_gstin FROM public.shop_settings WHERE id LIMIT 1;

  v_base := GREATEST(0, v_order.subtotal - v_order.discount + v_order.shipping_fee);
  v_total := v_base;

  IF p_enabled THEN
    IF v_order.gst_included THEN
      v_tax := round(v_base * p_rate / (100 + p_rate), 2);
    ELSE
      v_tax := round(v_base * p_rate / 100, 2);
      v_total := v_base + v_tax;
    END IF;
  END IF;

  IF v_order.payment_status <> 'pending' AND v_total <> v_order.total THEN
    RAISE EXCEPTION 'This order is no longer awaiting payment; its total cannot change';
  END IF;

  UPDATE public.orders
    SET tax_amount = v_tax,
        gst_rate = CASE WHEN p_enabled THEN p_rate ELSE 0 END,
        gstin = CASE WHEN p_enabled THEN v_gstin ELSE NULL END,
        total = v_total
    WHERE id = p_order_id;
  RETURN true;
END;
$function$;

REVOKE ALL ON FUNCTION public.set_order_gst(uuid, boolean, numeric) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.set_order_gst(uuid, boolean, numeric) TO service_role;