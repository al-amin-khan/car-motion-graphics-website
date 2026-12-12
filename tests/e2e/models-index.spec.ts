import { expect, test } from "@playwright/test";

/**
 * The Models index - the editorial lineup index.
 *
 * The guarantees:
 * 1. /models renders one card per model, in lineup order, each an accessible
 *    link to its detail route.
 * 2. Every link navigates to its slug URL and the detail page renders the
 *    model's own hero heading.
 * 3. Keyboard Tab reaches every card link in DOM order.
 * 4. Under reduced motion the card media keeps its static scale on hover.
 * 5. The page fits a 320px viewport without horizontal overflow.
 */

const MODELS = [
  { name: "Aeon", segment: "Hypercar", href: "/models/aeon" },
  { name: "Lucent", segment: "Sedan", href: "/models/lucent" },
  { name: "Meridian", segment: "SUV", href: "/models/meridian" },
  { name: "Vesper", segment: "Grand Tourer", href: "/models/vesper" },
] as const;

function linkName(model: (typeof MODELS)[number]) {
  return `${model.name}, ${model.segment}`;
}

test.describe("models index", () => {
  test("renders one card per model, each linking to its detail page", async ({
    page,
  }) => {
    const response = await page.goto("/models");
    expect(response?.status()).toBe(200);

    await expect(
      page.getByRole("heading", { level: 1, name: /The Lineup/ }),
    ).toBeVisible();
    await expect(page.locator("[data-model-card]")).toHaveCount(MODELS.length);

    for (const model of MODELS) {
      await expect(
        page.getByRole("link", { name: linkName(model), exact: true }),
      ).toHaveAttribute("href", model.href);
    }
  });

  test("each card navigates to its slug URL", async ({ page }) => {
    for (const model of MODELS) {
      await page.goto("/models");
      const link = page.getByRole("link", {
        name: linkName(model),
        exact: true,
      });
      // Centre the card first: Playwright's minimal scroll can leave the
      // link under the sticky header, where the click would be intercepted.
      await link.evaluate((element) =>
        element.scrollIntoView({ block: "center" }),
      );
      await link.click();
      await expect(page).toHaveURL(new RegExp(`${model.href}$`));
      // ... and the destination is the model's real detail page, not the 404.
      await expect(
        page.getByRole("heading", {
          level: 1,
          name: new RegExp(`^${model.name}$`, "i"),
        }),
      ).toBeVisible();
    }
  });

  test("keyboard Tab reaches every card link in DOM order", async ({
    page,
  }) => {
    await page.goto("/models");

    const reached: string[] = [];
    for (
      let press = 0;
      press < 30 && reached.length < MODELS.length;
      press++
    ) {
      await page.keyboard.press("Tab");
      const label = await page.evaluate(
        () => document.activeElement?.getAttribute("aria-label") ?? "",
      );
      if (MODELS.some((model) => linkName(model) === label)) reached.push(label);
    }

    expect(reached).toEqual(MODELS.map(linkName));
  });

  test("hover scales the media with motion and stays static under reduced motion", async ({
    page,
  }) => {
    const readScale = () =>
      page
        .locator("[data-model-media]")
        .first()
        .evaluate((element) => {
          const style = getComputedStyle(element);
          // Tailwind v4 expresses scale through the `scale` property, not
          // `transform`; read both so this assertion cannot pass vacuously.
          const scaleProperty =
            style.scale === "none"
              ? 1
              : (style.scale
                  .split(" ")
                  .map((part) =>
                    part.endsWith("%")
                      ? parseFloat(part) / 100
                      : parseFloat(part),
                  )[0] ?? 1);
          const transform =
            style.transform === "none"
              ? 1
              : new DOMMatrixReadOnly(style.transform).a;
          return scaleProperty * transform;
        });

    await page.goto("/models");
    await page.locator("[data-model-card]").first().hover();
    await expect.poll(readScale).toBeCloseTo(1.02, 2);

    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.reload();
    await page.locator("[data-model-card]").first().hover();
    await expect.poll(readScale).toBeCloseTo(1, 3);
  });

  test("fits a 320px viewport without horizontal overflow", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    await page.goto("/models");

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });
});
