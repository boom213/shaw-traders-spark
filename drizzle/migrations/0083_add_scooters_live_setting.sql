ALTER TABLE public.shop_settings
  ADD COLUMN scooters_live boolean NOT NULL DEFAULT false;

COMMENT ON COLUMN public.shop_settings.scooters_live IS 'Owner-controlled public visibility for the complete scooter storefront; staff catalogue and existing bookings remain available.';