import { createFileRoute } from "@tanstack/react-router";
import { BUSINESS } from "@/lib/catalog";
import { listedCategorySlugs, staticSitemapPages } from "@/lib/seo";
import { isSampleVehicle } from "@/lib/vehicles";

const BASE = BUSINESS.site;
const escape = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

function urlEntry(path: string, opts: { lastmod?: string | null; priority?: string; changefreq?: string } = {}) {
  return [
    "  <url>",
    `    <loc>${escape(BASE + path)}</loc>`,
    opts.lastmod ? `    <lastmod>${new Date(opts.lastmod).toISOString().slice(0, 10)}</lastmod>` : "",
    opts.changefreq ? `    <changefreq>${opts.changefreq}</changefreq>` : "",
    opts.priority ? `    <priority>${opts.priority}</priority>` : "",
    "  </url>",
  ]
    .filter(Boolean)
    .join("\n");
}

/**
 * Sitemap built from the live catalogue: every active, listed product and
 * category, plus public static pages. Scooters and samples follow the Owner's
 * discovery rules. Product timestamps come from each row's own updated_at.
 */
export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async () => {
        try {
          const [{ publicClient }, { scootersLiveServer }] = await Promise.all([
            import("@/lib/supabase-public.server"),
            import("@/lib/shop-settings.server"),
          ]);
          const scootersLive = await scootersLiveServer();
          const sb = publicClient();
          const entries: string[] = staticSitemapPages(scootersLive).map((p) =>
            urlEntry(p.path, { priority: p.priority, changefreq: p.changefreq }),
          );

          const { data: categories, error: catError } = await sb.from("categories").select("slug").order("slug");
          if (catError) throw new Error(catError.message);
          const categoryEntries = entries.length;
          const productRows: { categories: { slug: string } | null }[] = [];

          const pageSize = 1000;
          for (let page = 0; page < 20; page++) {
            const { data: products, error } = await sb
              .from("products")
              .select("slug, updated_at, categories(slug)")
              .eq("status", "visible")
              .eq("product_kind", "part")
              .order("slug")
              .range(page * pageSize, page * pageSize + pageSize - 1);
            if (error) throw new Error(error.message);
            for (const p of products ?? []) {
              productRows.push(p as unknown as { categories: { slug: string } | null });
              entries.push(urlEntry(`/product/${p.slug}`, { lastmod: p.updated_at, priority: "0.7", changefreq: "weekly" }));
            }
            if (!products || products.length < pageSize) break;
          }

          // Only categories with listed parts: empty ones are noindex until stocked.
          const listed = listedCategorySlugs(productRows);
          entries.splice(
            categoryEntries,
            0,
            ...(categories ?? [])
              .filter((c) => listed.has(c.slug))
              .map((c) => urlEntry(`/category/${c.slug}`, { priority: "0.8", changefreq: "daily" })),
          );

          if (scootersLive) {
            const { data: vehicles, error: vErr } = await sb
              .from("products")
              .select("slug, updated_at")
              .eq("status", "visible")
              .eq("product_kind", "vehicle")
              .order("slug");
            if (vErr) throw new Error(vErr.message);
            for (const v of vehicles ?? []) {
              if (isSampleVehicle(v.slug)) continue;
              entries.push(urlEntry(`/scooters/${v.slug}`, { lastmod: v.updated_at, priority: "0.8", changefreq: "weekly" }));
            }
          }

          const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries.join("\n")}\n</urlset>\n`;
          return new Response(xml, {
            headers: {
              "Content-Type": "application/xml; charset=utf-8",
              "Cache-Control": "public, max-age=3600",
            },
          });
        } catch (err) {
          console.error("sitemap generation failed", err);
          return new Response("Sitemap temporarily unavailable", { status: 503 });
        }
      },
    },
  },
});
