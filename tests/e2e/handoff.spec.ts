import { expect, test, type Page } from "@playwright/test";

/**
 * The car handoff - Task 17, design §7.4.
 *
 * The guarantees:
 * 1. Clicking a lineup panel navigates to the model page and the hero car is
 *    visible once the transition completes.
 * 2. With View Transitions available (default Chromium) the browser runs the
 *    morph path: startViewTransition is invoked and no overlay is rendered.
 * 3. With View Transitions unavailable (the feature flag mocked away) the
 *    Framer Motion overlay fallback flies the car from the source rect to the
 *    hero rect, then settles.
 * 4. Reduced motion is an instant cut: the page arrives, nothing transitions.
 * 5. The next-model plate hands off to the next car in lineup order, cyclic.
 */

const AEON = { name: "Aeon, Hypercar", path: "/models/aeon" } as const;

/** Home boot finishes on its own; wait so its curtain cannot swallow clicks. */
async function openLineup(page: Page) {
  await page.goto("/");
  await expect(page.locator("[data-boot]")).toHaveCount(0, {
    timeout: 10_000,
  });
}

test.describe("car handoff", () => {
  test("lineup panel navigates to the model hero via View Transitions", async ({
    page,
  }) => {
    await page.addInitScript(() => {
      const counter = { calls: 0 };
      (
        window as unknown as { __viewTransitions: number }
      ).__viewTransitions = 0;
      const original = document.startViewTransition?.bind(document);
      if (original) {
        Object.defineProperty(document, "startViewTransition", {
          configurable: true,
          value: (...args: Parameters<Document["startViewTransition"]>) => {
            counter.calls += 1;
            (window as unknown as { __viewTransitions: number }).__viewTransitions =
              counter.calls;
            return original(...args);
          },
        });
      }
    });

    await openLineup(page);
    await page.getByRole("link", { name: AEON.name, exact: true }).click();

    await expect(page).toHaveURL(new RegExp(`${AEON.path}$`));
    await expect(page.locator("[data-handoff-target]")).toBeVisible();

    // The View Transitions path owns the morph; the overlay never renders.
    await expect(page.locator("[data-handoff-overlay]")).toHaveCount(0);
    await expect
      .poll(() =>
        page.evaluate(
          () =>
            (window as unknown as { __viewTransitions?: number })
              .__viewTransitions ?? 0,
        ),
      )
      .toBeGreaterThan(0);
  });

  test("falls back to the overlay when View Transitions are unavailable", async ({
    page,
  }) => {
    await page.addInitScript(() => {
      // The feature flag mock: the browser API is gone before the app boots.
      Object.defineProperty(document, "startViewTransition", {
        configurable: true,
        value: undefined,
      });
    });

    await openLineup(page);
    await page.getByRole("link", { name: AEON.name, exact: true }).click();

    await expect(page).toHaveURL(new RegExp(`${AEON.path}$`));
    await expect(page.locator("[data-handoff-target]")).toBeVisible();

    // The overlay flies, then settles - the settled phase persists, so the
    // assertion cannot race the animation.
    await expect(page.locator("[data-handoff-overlay]")).toHaveAttribute(
      "data-handoff-phase",
      "done",
      { timeout: 10_000 },
    );

    // It lands exactly on the hero it hands off to: the final box matches.
    const landing = await page.evaluate(() => {
      const overlay = document.querySelector("[data-handoff-overlay]");
      const target = document.querySelector("[data-handoff-target]");
      if (!overlay || !target) return null;
      const from = overlay.getBoundingClientRect();
      const to = target.getBoundingClientRect();
      return {
        dx: Math.abs(from.x - to.x),
        dy: Math.abs(from.y - to.y),
        dw: Math.abs(from.width - to.width),
        dh: Math.abs(from.height - to.height),
      };
    });
    expect(landing).not.toBeNull();
    expect(landing!.dx).toBeLessThan(2);
    expect(landing!.dy).toBeLessThan(2);
    expect(landing!.dw).toBeLessThan(2);
    expect(landing!.dh).toBeLessThan(2);
  });

  test("reduced motion cuts straight to the model page", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");

    await page.getByRole("link", { name: AEON.name, exact: true }).click();

    await expect(page).toHaveURL(new RegExp(`${AEON.path}$`));
    await expect(page.locator("[data-handoff-target]")).toBeVisible();
    await expect(page.locator("[data-handoff-overlay]")).toHaveCount(0);
  });

  test("model card hands off to the model hero", async ({ page }) => {
    await page.goto("/models");

    const link = page.getByRole("link", { name: AEON.name, exact: true });
    await link.evaluate((element) =>
      element.scrollIntoView({ block: "center" }),
    );
    await link.click();

    await expect(page).toHaveURL(new RegExp(`${AEON.path}$`));
    await expect(page.locator("[data-handoff-target]")).toBeVisible();
  });

  test("next-model plate hands off to the next car, cyclic", async ({
    page,
  }) => {
    await page.goto("/models/aeon");

    const next = page.locator("[data-next-model] a[data-handoff]");
    await expect(next).toHaveAttribute("href", "/models/lucent");
    await next.click();

    await expect(page).toHaveURL(/\/models\/lucent$/);
    await expect(page.locator("[data-handoff-target]")).toBeVisible();

    // The lineup is cyclic: the last model points back at the first.
    await page.goto("/models/vesper");
    await expect(page.locator("[data-next-model] a[data-handoff]")).toHaveAttribute(
      "href",
      "/models/aeon",
    );
  });
});
