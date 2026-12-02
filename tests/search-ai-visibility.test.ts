import { beforeEach, describe, expect, it, vi } from "vitest";
import { productOfferDeliveryAndReturns, staticSitemapPages } from "@/lib/seo";
import { isSampleVehicle, scootersPublic } from "@/lib/vehicles";

const state = vi.hoisted(() => ({ scootersLive: false }));

vi.mock("@tanstack/react-start", () => ({
  createMiddleware: () => ({ server: () => null }),
  createServerFn: () => {
    const make = (validate: (data: unknown) => unknown) =>
      (fn: (context: { data: unknown }) => unknown) =>
      (args?: { data: unknown }) => fn({ data: validate(args?.data) });
    const builder = {
      middleware: () => builder,
      inputValidator: (validate: (data: unknown) => unknown) => ({ handler: make(validate) }),
      handler: make((data) => data),
    };
    return builder;
  },
}));

vi.mock("@/lib/shop-settings.server", () => ({
  scootersLiveServer: async () => state.scootersLive,
}));

vi.mock("@/lib/supabase-public.server", () => ({
  publicClient: () => ({
    from: (table: string) => {
      const query: Record<string, unknown> = {};
      let kind = "";
      query.select = () => query;
      query.order = () => query;
      query.range = () => query;
      query.limit = () => query;
      query.eq = (column: string, value: string) => {
        if (column === "product_kind") kind = value;
        return query;
      };
      query.then = (resolve: (value: unknown) => void) => resolve({
        data: table === "categories"
          ? [{ slug: "chargers", name: "Chargers" }]
          : kind === "part"
            ? [{ slug: "48v-charger", updated_at: "2026-11-01T00:00:00Z", categories: { slug: "chargers" } }]
            : kind === "vehicle"
              ? [
                  { slug: "real-scooter", updated_at: "2026-11-01T00:00:00Z" },
                  { slug: "sample-city-lite", updated_at: "2026-11-01T00:00:00Z" },
                ]
              : [],
        error: null,
      });
      return query;
    },
  }),
}));

beforeEach(() => {
  state.scootersLive = false;
});

describe("scooter visibility helpers", () => {
  it("defaults off and only enables scooters for an explicit true setting", () => {
    expect(scootersPublic(undefined)).toBe(false);
    expect(scootersPublic({ scootersLive: false })).toBe(false);
    expect(scootersPublic({ scootersLive: true })).toBe(true);
  });

  it("recognises sample slugs without matching real models", () => {
    expect(isSampleVehicle("sample-city-lite")).toBe(true);
    expect(isSampleVehicle("SAMPLE-RANGE-MAX")).toBe(true);
    expect(isSampleVehicle("city-lite")).toBe(false);
    expect(isSampleVehicle("my-sample-city-lite")).toBe(false);
  });

  it("keeps order tracking out of the static sitemap and gates scooters", () => {
    expect(staticSitemapPages(false).some((page) => page.path === "/track")).toBe(false);
    expect(staticSitemapPages(true).some((page) => page.path === "/track")).toBe(false);
    expect(staticSitemapPages(false).some((page) => page.path === "/scooters")).toBe(false);
    expect(staticSitemapPages(true).some((page) => page.path === "/scooters")).toBe(true);
  });
});

describe("product offer facts", () => {
  it("states the existing 7-day Indian return policy", () => {
    const facts = productOfferDeliveryAndReturns();
    expect(facts.hasMerchantReturnPolicy).toMatchObject({
      applicableCountry: "IN",
      merchantReturnDays: 7,
      returnPolicyCategory: "https://schema.org/MerchantReturnFiniteReturnWindow",
      returnFees: "https://schema.org/ReturnShippingFees",
      returnMethod: "https://schema.org/ReturnByMail",
    });
  });

  it("uses the existing free standard delivery and 3–6 day checkout promise", () => {
    const facts = productOfferDeliveryAndReturns();
    expect(facts.shippingDetails.shippingDestination.addressCountry).toBe("IN");
    expect(facts.shippingDetails.shippingRate).toMatchObject({ value: "0", currency: "INR" });
    expect(facts.shippingDetails.deliveryTime.transitTime).toMatchObject({ minValue: 3, maxValue: 6 });
  });
});

describe("discovery routes", () => {
  const getSitemap = async () => {
    const { Route } = await import("@/routes/sitemap[.]xml");
    const handlers = (Route.options as { server: { handlers: { GET: () => Promise<Response> } } }).server.handlers;
    return await (await handlers.GET()).text();
  };

  it("omits every scooter URL and order tracking while switched off", async () => {
    const xml = await getSitemap();
    expect(xml).not.toContain("/scooters");
    expect(xml).not.toContain("/track");
    expect(xml).toContain("/product/48v-charger");
  });

  it("includes real scooters but never samples while switched on", async () => {
    state.scootersLive = true;
    const xml = await getSitemap();
    expect(xml).toContain("/scooters</loc>");
    expect(xml).toContain("/scooters/real-scooter</loc>");
    expect(xml).not.toContain("sample-city-lite");
    expect(xml).not.toContain("/track");
  });

  it("serves a plain-text AI summary without scooters or samples while off", async () => {
    const { Route } = await import("@/routes/llms[.]txt");
    const handlers = (Route.options as { server: { handlers: { GET: (ctx: { request: Request }) => Promise<Response> } } }).server.handlers;
    const response = await handlers.GET({ request: new Request("https://shawtradersev.com/llms.txt") });
    const text = await response.text();
    expect(response.headers.get("Content-Type")).toBe("text/plain; charset=utf-8");
    expect(text).toContain("# Shaw Traders EV");
    expect(text).toContain("7501849610");
    expect(text).toContain("[Chargers](/category/chargers)");
    expect(text).not.toContain("/scooters");
    expect(text).not.toContain("sample-");
    expect(text).not.toContain("/manage");
  });

  it("adds only the scooter section link when switched on", async () => {
    state.scootersLive = true;
    const { Route } = await import("@/routes/llms[.]txt");
    const handlers = (Route.options as { server: { handlers: { GET: (ctx: { request: Request }) => Promise<Response> } } }).server.handlers;
    const text = await (await handlers.GET({ request: new Request("https://shawtradersev.com/llms.txt") })).text();
    expect(text).toContain("[Electric scooters](/scooters)");
    expect(text).not.toContain("sample-");
  });
});

describe("public scooter functions", () => {
  it("return no public models or model details while switched off", async () => {
    const { listVehicles, getVehicle, compareVehicles } = await import("@/lib/vehicles.functions");
    expect(await listVehicles()).toEqual([]);
    expect(await getVehicle({ data: { slug: "real-scooter" } })).toBeNull();
    expect(await compareVehicles({ data: { slugs: ["real-scooter"] } })).toEqual([]);
  });

  it("return real public models again when switched on", async () => {
    state.scootersLive = true;
    const { listVehicles } = await import("@/lib/vehicles.functions");
    const models = await listVehicles();
    expect(models.some((model) => model.slug === "real-scooter")).toBe(true);
  });

  it("reject new test-ride, finance, exchange and token-booking requests while off", async () => {
    const { requestTestRide, requestFinance, requestExchange } = await import("@/lib/vehicles.functions");
    const base = { slug: "real-scooter", name: "Test Customer", phone: "9876543210" };
    expect(await requestTestRide({ data: { ...base, date: "", slot: "" } })).toMatchObject({ ok: false });
    expect(await requestFinance({ data: base })).toMatchObject({ ok: false });
    expect(await requestExchange({ data: base })).toMatchObject({ ok: false });
    const { startBooking } = await import("@/lib/booking.functions");
    expect(await startBooking({ data: base })).toMatchObject({ error: expect.stringContaining("not available") });
  });
});

describe("scooter page metadata", () => {
  const vehicle = {
    name: "Sample City Lite",
    brand: "Demo",
    description: "Demo model",
    specs: { certifiedRange: "80 km" },
    price: { onRoad: 90000 },
  };
  type Head = (ctx: unknown) => {
    meta: { name?: string; content?: string }[];
    scripts: { children: string }[];
  };

  it("marks the coming-soon detail page noindex and emits no Product JSON-LD", async () => {
    const { Route } = await import("@/routes/scooters.$slug");
    const head = Route.options.head as unknown as Head;
    const result = head({
      params: { slug: "real-scooter" },
      loaderData: { settings: { scootersLive: false }, vehicle, others: [] },
    });
    expect(result.meta.find((tag) => tag.name === "robots")?.content).toBe("noindex, nofollow");
    expect(result.scripts.some((script) => script.children.includes('"Product"'))).toBe(false);
  });

  it("keeps sample pages noindex and removes only Product/Offer JSON-LD while live", async () => {
    const { Route } = await import("@/routes/scooters.$slug");
    const head = Route.options.head as unknown as Head;
    const result = head({
      params: { slug: "sample-city-lite" },
      loaderData: { settings: { scootersLive: true }, vehicle, others: [] },
    });
    expect(result.meta.find((tag) => tag.name === "robots")?.content).toBe("noindex, nofollow");
    expect(result.scripts.some((script) => script.children.includes('"Product"'))).toBe(false);
    expect(result.scripts.some((script) => script.children.includes('"Offer"'))).toBe(false);
    expect(result.scripts.some((script) => script.children.includes('"BreadcrumbList"'))).toBe(true);
  });
});
