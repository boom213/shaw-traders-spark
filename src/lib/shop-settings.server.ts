/**
 * Server-side read of the same allowlisted public settings used by the root
 * loader. The service client is needed because the settings row also contains
 * private operations fields; only this explicit projection leaves the server.
 */
const PUBLIC_SETTINGS_SELECT = "ordering_mode, browse_banner, show_showroom_section, scooters_live, gst_enabled, gst_rate, prices_include_gst, gstin, legal_name, billing_address, cod_enabled, cod_limit, min_order_value, cod_min_order_value, cod_pincodes, support_email, grievance_officer_name, grievance_officer_email, grievance_officer_phone, policy_updated_at";

export async function loadPublicShopSettings() {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data, error } = await supabaseAdmin
    .from("shop_settings")
    .select(PUBLIC_SETTINGS_SELECT)
    .abortSignal(AbortSignal.timeout(4_000))
    .maybeSingle();

  if (error) throw new Error("Could not load shop settings");
  return data;
}

/** Public scooter browsing and new bookings default to off, including on errors. */
export async function scootersLiveServer(): Promise<boolean> {
  try {
    return (await loadPublicShopSettings())?.scooters_live === true;
  } catch (error) {
    console.error("Scooter visibility read failed; keeping scooters private", error);
    return false;
  }
}
