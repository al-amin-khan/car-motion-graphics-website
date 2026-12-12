import { expect, test, type Page } from "@playwright/test";

/**
 * The SEO surface.
 *
 * The guarantees:
 * 1. Every indexable route has a unique `<title>`, a non-empty meta
 *    description and exactly one `h1`.
 * 2. URL-based metadata is absolute: `metadataBase` is configured, so the
 *    canonical link and the social image are never relative URLs.
 * 3. Structured data is valid JSON: Organization on `/`, Product + Offer
 *    (with a price) on every model page.
 * 4. `/sitemap.xml` lists every indexable route and `/robots.txt` points at it.
 */

const MODEL_SLUGS = ["aeon", "lucent", "meridian", "vesper"] as const;

const ROUTES = [
  "/",
  "/models",
  ...MODEL_SLUGS.map((slug) => `/models/${slug}`),
  "/marque",
  "/reserve",
] as const;

const NOT_FOUND = "/this-route-does-not-exist";

interface JsonLdNode {
  "@type"?: string;
  name?: string;
  url?: string;
  offers?: {
    "@type"?: string;
    price?: string | number;
    priceCurrency?: string;
    availability?: string;
  };
  [key: string]: unknown;
}

/** Every `application/ld+json` block on the page, parsed - invalid JSON throws. */
async function readJsonLd(page: Page): Promise<JsonLdNode[]> {
  const blocks = await page
    .locator('script[type="application/ld+json"]')
    .allTextContents();
  return blocks.map((block) => JSON.parse(block) as JsonLdNode);
}

test.describe("seo surface", () => {
  for (const route of ROUTES) {
    test(`${route} carries absolute, complete metadata`, async ({ page }) => {
      const response = await page.goto(route);
      expect(response?.status()).toBe(200);

      // One main heading per page, never zero and never competing h1s.
      await expect(page.locator("h1")).toHaveCount(1);

      await expect(page.locator('meta[name="description"]')).toHaveAttribute(
        "content",
        /\S/,
      );

      // metadataBase is set: URL-based metadata resolves to absolute URLs.
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
        "href",
        /^https?:\/\//,
      );
      await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
        "content",
        /^https?:\/\//,
      );
    });
  }

  test("titles are unique across routes, including the 404", async ({
    page,
  }) => {
    const titles: string[] = [];

    for (const route of [...ROUTES, NOT_FOUND]) {
      await page.goto(route);
      const title = await page.title();
      expect(title.trim(), route).not.toBe("");
      titles.push(title);
    }

    expect(new Set(titles).size).toBe(titles.length);
  });

  test("the home page declares the Organization", async ({ page }) => {
    await page.goto("/");

    const organization = (await readJsonLd(page)).find(
      (node) => node["@type"] === "Organization",
    );

    expect(organization).toBeDefined();
    expect(organization?.name).toBe("VEYRA");
    expect(organization?.url).toMatch(/^https?:\/\//);
  });

  for (const slug of MODEL_SLUGS) {
    test(`/models/${slug} declares Product + Offer with a price`, async ({
      page,
    }) => {
      await page.goto(`/models/${slug}`);

      const product = (await readJsonLd(page)).find(
        (node) => node["@type"] === "Product",
      );

      expect(product).toBeDefined();
      expect(product?.offers?.["@type"]).toBe("Offer");
      expect(Number(product?.offers?.price)).toBeGreaterThan(0);
      expect(product?.offers?.priceCurrency).toBe("USD");
    });
  }

  test("robots.txt allows crawling and points at the sitemap", async ({
    request,
  }) => {
    const response = await request.get("/robots.txt");
    expect(response.status()).toBe(200);

    const body = await response.text();
    expect(body).toContain("User-Agent: *");
    expect(body).toMatch(/Sitemap: https?:\/\/\S+\/sitemap\.xml/);
  });

  test("sitemap.xml lists every indexable route", async ({ request }) => {
    const response = await request.get("/sitemap.xml");
    expect(response.status()).toBe(200);

    const xml = await response.text();
    const paths = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) =>
      // Normalize the origin away and drop the trailing slash so "/" and
      // "/models" compare as plain route paths.
      new URL(match[1]).pathname.replace(/\/$/, ""),
    );

    expect(new Set(paths.map((path) => path || "/"))).toEqual(
      new Set(ROUTES),
    );
  });
});
