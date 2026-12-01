CREATE OR REPLACE FUNCTION public.guard_profile_trade_fields()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO 'public'
AS $function$
BEGIN
  IF current_user NOT IN ('postgres', 'service_role') AND NOT public.is_staff(auth.uid()) THEN
    IF TG_OP = 'INSERT' THEN
      NEW.customer_type := 'retail';
      NEW.price_tier := 'retail';
      NEW.trade_approved_at := NULL;
      NEW.credit_limit := 0;
      NEW.payment_terms_days := 0;
      NEW.business_name := NULL;
    ELSE
      NEW.customer_type := OLD.customer_type;
      NEW.price_tier := OLD.price_tier;
      NEW.trade_approved_at := OLD.trade_approved_at;
      NEW.credit_limit := OLD.credit_limit;
      NEW.payment_terms_days := OLD.payment_terms_days;
      NEW.business_name := OLD.business_name;
    END IF;
  END IF;
  RETURN NEW;
END;
$function$;