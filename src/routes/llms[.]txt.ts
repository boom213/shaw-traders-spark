import { createFileRoute } from "@tanstack/react-router";
import { BUSINESS } from "@/lib/catalog";
import { edgeCachedResponse } from "@/lib/edge-cache";
import { listedCategorySlugs } from "@/lib/seo";

const PAGE_LINKS = [
  { path: "/shop", title: "Shop EV parts", description: "Browse visible EV spare parts and accessories." },
  { path: "/categories", title: "Part categories", description: "Browse parts by category." },
  { path: "/service", title: "Service and history", description: "Book a service slot or look up an existing vehicle's service history." },
  { path: "/bulk", title: "Bulk orders", description: "Request a one-off bulk order quote." },
  { path: "/trade", title: "Trade accounts", description: "Wholesale account information and applications." },
  { path: "/contact", title: "Contact", description: "Phone, WhatsApp, address and directions." },
  { path: "/returns", title: "Returns", description: "Return window, courier charges and damaged-part replacements." },
  { path: "/shipping", title: "Shipping", description: "Delivery areas, charges and timelines." },
  { path: "/warranty", title: "Warranty", description: "Warranty coverage and claims." },
] as const;

/** A concise, public-only site map for AI assistants. */
export const Route = createFileRoute("/llms.txt")({
  server: {
    handlers: {
      GET: async ({ request }) => edgeCachedResponse(request.url, async () => {
        try {
          const [{ publicClient }, { scootersLiveServer }] = await Promise.all([
            import("@/lib/supabase-public.server"),
            import("@/lib/shop-settings.server"),
          ]);
          const scootersLive = await scootersLiveServer();
          const sb = publicClient();
          const { data: categories, error: categoryError } = await sb
            .from("categories")
            .select("slug, name")
            .order("sort_order");
          if (categoryError) throw new Error(categoryError.message);

          const productRows: { categories: { slug: string } | null }[] = [];
          const pageSize = 1000;
          for (let page = 0; page < 20; page++) {
            const { data: products, error } = await sb
              .from("products")
              .select("categories(slug)")
              .eq("status", "visible")
              .eq("product_kind", "part")
              .order("slug")
              .range(page * pageSize, page * pageSize + pageSize - 1);
            if (error) throw new Error(error.message);
            productRows.push(...(products ?? []) as unknown as { categories: { slug: string } | null }[]);
            if (!products || products.length < pageSize) break;
          }
          const listed = listedCategorySlugs(productRows);
          const visibleCategories = (categories ?? []).filter((category) => listed.has(category.slug));

          const links = [
            ...PAGE_LINKS.slice(0, 2),
            ...(scootersLive ? [{ path: "/scooters", title: "Electric scooters", description: "Real scooter models, specifications and booking." }] : []),
            ...PAGE_LINKS.slice(2),
          ];
          const text = [
            `# ${BUSINESS.name}`,
            "",
            "> Genuine EV spare parts, batteries, chargers and accessories in Bud Bud, West Bengal.",
            "",
            `Address: ${BUSINESS.address}`,
            `Phone: +91 ${BUSINESS.phone}`,
            "Opening hours: Monday–Saturday 09:00–20:00; Sunday 10:00–14:00 (India time).",
            "",
            "## Pages",
            "",
            ...links.map((link) => `- [${link.title}](${link.path}): ${link.description}`),
            "",
            "## Categories",
            "",
            ...(visibleCategories.length > 0
              ? visibleCategories.map((category) => `- [${category.name}](/category/${category.slug}): Visible EV parts in this category.`)
              : ["- [Shop EV parts](/shop): Browse the current visible parts catalogue."]),
            "",
          ].join("\n");

          return new Response(text, {
            headers: {
              "Content-Type": "text/plain; charset=utf-8",
              "Cache-Control": "public, max-age=3600, immutable",
            },
          });
        } catch (error) {
          console.error("llms.txt generation failed", error);
          return new Response("Site summary temporarily unavailable", {
            status: 503,
            headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" },
          });
        }
      }),
    },
  },
});
