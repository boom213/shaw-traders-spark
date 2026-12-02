/**
 * Product name for titles and descriptions, with the brand in front only when
 * it adds something: never the shop's own name (the title already ends in
 * "Shaw Traders EV") and never a brand the name already contains.
 */
export function productHeading(brand: string | null | undefined, name: string): string {
  const b = (brand ?? "").trim();
  if (!b) return name;
  if (isShopOwnBrand(b) || name.toLowerCase().includes(b.toLowerCase())) return name;
  return `${b} ${name}`;
}

/** The shop's own "Shaw Traders" brand, which needs no label next to its own name. */
export function isShopOwnBrand(brand: string | null | undefined): boolean {
  return (brand ?? "").trim().toLowerCase().startsWith("shaw traders");
}

/** Category slugs that have at least one visible part, from product rows. */
export function listedCategorySlugs(rows: { categories: { slug: string } | null }[]): Set<string> {
  const slugs = new Set<string>();
  for (const r of rows) if (r.categories?.slug) slugs.add(r.categories.slug);
  return slugs;
}

export type StaticSitemapPage = { path: string; priority: string; changefreq: string };

/** Public, indexable static pages. Order tracking and private pages are excluded. */
export function staticSitemapPages(scootersLive: boolean): StaticSitemapPage[] {
  return [
    { path: "/", priority: "1.0", changefreq: "daily" },
    { path: "/shop", priority: "0.9", changefreq: "daily" },
    ...(scootersLive ? [{ path: "/scooters", priority: "0.9", changefreq: "daily" }] : []),
    { path: "/service", priority: "0.5", changefreq: "monthly" },
    { path: "/categories", priority: "0.8", changefreq: "weekly" },
    { path: "/offers", priority: "0.7", changefreq: "weekly" },
    { path: "/bulk", priority: "0.6", changefreq: "monthly" },
    { path: "/about", priority: "0.5", changefreq: "monthly" },
    { path: "/brand", priority: "0.6", changefreq: "monthly" },
    { path: "/contact", priority: "0.6", changefreq: "monthly" },
    { path: "/trade", priority: "0.6", changefreq: "monthly" },
    { path: "/returns", priority: "0.4", changefreq: "yearly" },
    { path: "/shipping", priority: "0.4", changefreq: "yearly" },
    { path: "/warranty", priority: "0.4", changefreq: "yearly" },
    { path: "/privacy", priority: "0.3", changefreq: "yearly" },
    { path: "/terms", priority: "0.3", changefreq: "yearly" },
  ];
}

/**
 * Facts already shown at checkout and on the shipping/returns pages. Standard
 * delivery is free and takes 3–6 working days; packing takes up to one day.
 */
export function productOfferDeliveryAndReturns() {
  return {
    shippingDetails: {
      "@type": "OfferShippingDetails",
      shippingDestination: { "@type": "DefinedRegion", addressCountry: "IN" },
      shippingRate: { "@type": "MonetaryAmount", value: "0", currency: "INR" },
      deliveryTime: {
        "@type": "ShippingDeliveryTime",
        handlingTime: { "@type": "QuantitativeValue", minValue: 0, maxValue: 1, unitCode: "DAY" },
        transitTime: { "@type": "QuantitativeValue", minValue: 3, maxValue: 6, unitCode: "DAY" },
      },
    },
    hasMerchantReturnPolicy: {
      "@type": "MerchantReturnPolicy",
      applicableCountry: "IN",
      returnPolicyCategory: "https://schema.org/MerchantReturnFiniteReturnWindow",
      merchantReturnDays: 7,
      returnFees: "https://schema.org/ReturnShippingFees",
      returnMethod: "https://schema.org/ReturnByMail",
    },
  } as const;
}
