import { createServerFn } from "@tanstack/react-start";

/** Return only the storefront settings that customers need to render or place orders. */
export const getPublicShopSettings = createServerFn({ method: "GET" }).handler(async () => {
  const { loadPublicShopSettings } = await import("@/lib/shop-settings.server");
  return await loadPublicShopSettings();
});