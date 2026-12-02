import { createFileRoute } from "@tanstack/react-router";
import { CategoryGrid } from "@/components/site/CategoryGrid";
import { SectionHeading } from "@/components/site/Empty";
import { breadcrumbLd, canonical, visibleNavCategories } from "@/lib/catalog";
import { categoriesQuery } from "@/lib/queries";

const TITLE = "All EV Part Categories — Shaw Traders EV";
const DESCRIPTION =
  "Browse every EV spare-part category at Shaw Traders EV, Bud Bud: chargers, body parts, brake parts, lighting, wheels and tyres, wiring and more for electric scooters, e-bikes and e-rickshaws.";

export const Route = createFileRoute("/categories")({
  loader: async ({ context }) => {
    const categories = await context.queryClient.ensureQueryData(categoriesQuery());
    return { listed: visibleNavCategories(categories).map((c) => ({ name: c.name, slug: c.slug })) };
  },
  head: ({ loaderData }) => {
    const listed = loaderData?.listed ?? [];
    const itemList = {
      "@context": "https://schema.org",
      "@type": "ItemList",
      name: "EV part categories",
      itemListElement: listed.map((c, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: c.name,
        url: canonical(`/category/${c.slug}`),
      })),
    };
    return {
      meta: [
        { title: TITLE },
        { name: "description", content: DESCRIPTION },
        { property: "og:title", content: TITLE },
        { property: "og:description", content: DESCRIPTION },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary" },
        { property: "og:url", content: canonical("/categories") },
      ],
      links: [{ rel: "canonical", href: canonical("/categories") }],
      scripts: [
        breadcrumbLd([{ name: "Categories", path: "/categories" }]),
        ...(listed.length ? [{ type: "application/ld+json", children: JSON.stringify(itemList) }] : []),
      ],
    };
  },

  component: () => (
    <div className="container-page py-10">
      <SectionHeading as="h1" title="All Categories" subtitle="Parts and accessories for electric scooters, e-bikes and e-rickshaws." />
      <p className="-mt-2 mb-6 max-w-2xl text-sm text-muted-foreground">
        Shaw Traders EV in Bud Bud sells genuine spare parts for electric scooters, e-bikes and e-rickshaws. Each category lists its parts with price and stock, ready to order online or pick up at the shop.
      </p>
      <CategoryGrid />
    </div>
  ),
  errorComponent: () => (
    <div role="alert" className="container-page py-20 text-center text-sm text-muted-foreground">Categories could not be loaded. Please refresh.</div>
  ),
  notFoundComponent: () => <div className="container-page py-20 text-center text-sm text-muted-foreground">Not found.</div>,
});
