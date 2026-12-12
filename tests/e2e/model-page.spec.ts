import { expect, test } from "@playwright/test";

/**
 * The model detail page - hero, story and gallery.
 *
 * The guarantees:
 * 1. Every model in the lineup has its own page: the hero name, the
 *    price-from line and the four key specs render from the content model.
 * 2. Per-model metadata: the title follows the layout template and the OG
 *    image is the model's hero.
 * 3. An unknown slug renders the cinematic 404 UI (a soft 404 with a
 *    noindex tag under Cache Components).
 * 4. A gallery image that fails to load keeps its plate, alt copy and
 *    captions intact (ADR 0006).
 * 5. Under reduced motion the hero and gallery are in their final state:
 *    no clip, no parallax transform.
 * 6. The page fits a 320px viewport without horizontal overflow.
 * 7. The reserve CTA carries the model to `/reserve` pre-selected.
 */

const MODELS = [
  { slug: "aeon", name: "Aeon", price: "$1,250,000" },
  { slug: "lucent", name: "Lucent", price: "$148,000" },
  { slug: "meridian", name: "Meridian", price: "$118,000" },
  { slug: "vesper", name: "Vesper", price: "$210,000" },
] as const;

function headingName(name: string) {
  return new RegExp(`^${name}$`, "i");
}

test.describe("model detail page", () => {
  test("renders the hero, price-from and key specs for a model", async ({
    page,
  }) => {
    const response = await page.goto("/models/aeon");
    expect(response?.status()).toBe(200);

    const hero = page.locator("[data-model-hero]");
    await expect(
      page.getByRole("heading", { level: 1, name: headingName("Aeon") }),
    ).toBeVisible();
    await expect(hero.getByText("From $1,250,000")).toBeVisible();

    // The key spec strip: one entry per content spec, label and value.
    const specs = hero.locator("[data-model-key-specs] > li");
    await expect(specs).toHaveCount(4);
    for (const [label, value] of [
      ["Range", "320"],
      ["Peak power", "1,410"],
      ["0-60 mph", "1.9"],
      ["Seats", "2"],
    ] as const) {
      const item = specs.filter({ hasText: label });
      await expect(item).toHaveCount(1);
      await expect(item).toContainText(value);
    }

    // The hero image is a real image with real alt text.
    const image = hero.locator("[data-model-hero-media] img");
    await expect(image).toBeVisible();
    await expect(image).toHaveAttribute("alt", /VEYRA Aeon/);
  });

  for (const model of MODELS) {
    test(`${model.slug} has its own detail page`, async ({ page }) => {
      const response = await page.goto(`/models/${model.slug}`);
      expect(response?.status()).toBe(200);

      await expect(
        page.getByRole("heading", {
          level: 1,
          name: headingName(model.name),
        }),
      ).toBeVisible();
      await expect(page.getByText(`From ${model.price}`)).toBeVisible();
    });
  }

  test("sets per-model metadata with the hero as OG image", async ({
    page,
  }) => {
    await page.goto("/models/aeon");

    await expect(page).toHaveTitle("Aeon | VEYRA");
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
      "content",
      /\/media\/models\/aeon\/hero-16x9\.jpg$/,
    );
  });

  test("an unknown slug renders the 404 page", async ({ page }) => {
    await page.goto("/models/not-a-model");

    // With Cache Components the shell streams before the dynamic segment
    // resolves, so an unknown param is a soft 404: the UI below plus the
    // injected noindex tag, never an indexable 200 (Next docs, loading.mdx
    // "Status codes"). A hard 404 would need a Proxy-level slug check.
    await expect(
      page.getByRole("heading", { level: 1, name: "The road ends here." }),
    ).toBeVisible();
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
      "content",
      /noindex/,
    );
  });

  test("a failed gallery image keeps its plate, alt copy and caption", async ({
    page,
  }) => {
    // Only the gallery images fail; the hero still loads.
    await page.route("**/_next/image**", (route) =>
      route.request().url().includes("gallery-")
        ? route.abort()
        : route.continue(),
    );
    await page.goto("/models/aeon");

    const figures = page.locator("[data-gallery-item]");
    await expect(figures).toHaveCount(3);

    for (let index = 0; index < 3; index++) {
      const figure = figures.nth(index);
      const fallback = figure.locator("[data-gallery-fallback]");
      await expect(fallback).toBeVisible();
      await expect(fallback).not.toBeEmpty();

      // The plate keeps the declared aspect ratio instead of collapsing.
      const box = await figure.locator("[data-gallery-plate]").boundingBox();
      expect(box?.height ?? 0).toBeGreaterThan(120);

      // The caption survives too.
      await expect(figure.locator("figcaption")).not.toBeEmpty();
    }
  });

  test("reduced motion shows the hero and gallery in their final state", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/models/aeon");

    await expect(
      page.getByRole("heading", { level: 1, name: headingName("Aeon") }),
    ).toBeInViewport();

    // No entrance clip and no parallax transforms are applied by motion.
    const clipPath = await page
      .locator("[data-model-hero-plate]")
      .evaluate((element) => (element as HTMLElement).style.clipPath);
    expect(clipPath).toBe("");

    const galleryMedia = page.locator("[data-gallery-media]");
    await expect(galleryMedia).toHaveCount(3);
    for (let index = 0; index < 3; index++) {
      const transform = await galleryMedia
        .nth(index)
        .evaluate((element) => (element as HTMLElement).style.transform);
      expect(transform).toBe("");
    }
  });

  test("fits a 320px viewport without horizontal overflow", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    await page.goto("/models/aeon");

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });

  test("the reserve CTA pre-selects the model on the reserve page", async ({
    page,
  }) => {
    await page.goto("/models/aeon");

    const cta = page.locator("[data-model-reserve]");
    await expect(cta).toBeVisible();
    await cta.getByRole("link", { name: "Reserve yours" }).click();

    await expect(page).toHaveURL(/\/reserve\?model=aeon$/);
    const select = page.getByLabel("Model", { exact: true });
    await expect(select).toHaveValue("aeon");
    await expect(select.locator("option:checked")).toHaveText("Aeon");
  });
});
