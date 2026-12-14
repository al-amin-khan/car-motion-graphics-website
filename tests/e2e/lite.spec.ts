import { expect, test } from "@playwright/test";

/**
 * The lite-device path, validated end to end (Task 20 review).
 *
 * A phone-class viewport with weak hardware signals must get the static
 * compositions everywhere: no WebGL canvas on any route, no pinned scrub for
 * the Arrival or the Aerodynamics stage, no scrubbed layer work in the Cabin,
 * Performance or Invitation. The Lineup keeps its pin (the browsing mechanic)
 * and the CSS grain stays - lite is not "no atmosphere".
 */

test.describe("lite device", () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
      Object.defineProperty(navigator, "hardwareConcurrency", {
        configurable: true,
        get: () => 2,
      });
      Object.defineProperty(navigator, "deviceMemory", {
        configurable: true,
        get: () => 2,
      });
    });
    await page.setViewportSize({ width: 390, height: 844 });
  });

  /** Wheel through the whole page so every lazy scene had its chance. */
  async function scrollThrough(page: import("@playwright/test").Page) {
    const height = await page.evaluate(
      () => document.documentElement.scrollHeight,
    );
    for (let y = 0; y < height; y += 400) {
      await page.mouse.wheel(0, 400);
      await page.waitForTimeout(30);
    }
    await page.waitForTimeout(600);
  }

  test("home never mounts WebGL and skips the hero/technical pins", async ({
    page,
  }) => {
    await page.goto("/");
    await expect(page.locator("[data-boot]")).toHaveCount(0, {
      timeout: 10_000,
    });

    // The grain is CSS, so lite devices keep it.
    await expect(page.locator("[data-grain-layer]")).toHaveCount(1);

    await scrollThrough(page);

    // No canvas anywhere: the sweep never arms, the field never imports.
    await expect(page.locator("canvas")).toHaveCount(0);

    // Arrival and Aerodynamics collapse their pinned scrubs...
    await expect(
      page.locator(".pin-spacer").filter({ has: page.locator("[data-arrival]") }),
    ).toHaveCount(0);
    await expect(
      page
        .locator(".pin-spacer")
        .filter({ has: page.locator("[data-aerodynamics-stage]") }),
    ).toHaveCount(0);

    // ...the Lineup keeps its one pin: it is the browsing mechanic.
    await expect(
      page.locator(".pin-spacer").filter({ has: page.locator("[data-lineup]") }),
    ).toHaveCount(1);
  });

  test("the scrubbed sections keep their final states", async ({ page }) => {
    await page.goto("/");

    // Cabin: the plate is never clipped by a scrub.
    await page.locator("[data-cabin]").scrollIntoViewIfNeeded();
    await expect(page.locator("[data-cabin-plate]")).toHaveJSProperty(
      "style.clipPath",
      "",
    );

    // Performance: the counters stay at the server-rendered final figures.
    await page.locator("[data-performance]").scrollIntoViewIfNeeded();
    const counters = page.locator("[data-counter]");
    const expected = await counters.evaluateAll((elements) =>
      elements.map((element) => {
        const target = Number((element as HTMLElement).dataset.target);
        const decimals = Number((element as HTMLElement).dataset.decimals ?? 0);
        return target.toLocaleString("en-US", {
          minimumFractionDigits: decimals,
          maximumFractionDigits: decimals,
        });
      }),
    );
    for (let index = 0; index < expected.length; index++) {
      await expect(counters.nth(index)).toHaveText(expected[index]);
    }

    // Invitation: the CTA and its rule are in place, untouched by a timeline.
    await page.locator("[data-invitation]").scrollIntoViewIfNeeded();
    await expect(page.locator("[data-invitation-cta]")).toBeVisible();
    await expect(
      page.locator("[data-invitation-cta] > div").first(),
    ).toHaveJSProperty("style.transform", "");
  });

  test("a model page mounts no canvas either", async ({ page }) => {
    await page.goto("/models/aeon");

    await page.locator("[data-config-preview], [data-model-hero]").first().waitFor();
    await expect(page.locator("canvas")).toHaveCount(0);
    await expect(page.locator("[data-config-3d-toggle]")).toHaveCount(0);
  });
});
