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
  for (const [sourceId, name] of [
    ["aeon", AEON.name],
    ["studio-aeon", "Explore Aeon"],
  ]) {
    test(`${sourceId} navigates to the model hero via View Transitions`, async ({
      page,
    }) => {
      await page.addInitScript((id) => {
        // Record the view-transition-name React applies to the car on each side
        // of the morph. The names only exist during the transition, so the
        // probe wraps startViewTransition: source names are live when the
        // browser is called (it is about to snapshot the old page), target
        // names once the update callback has committed the new page.
        const record = { calls: 0, sourceName: "", targetName: "" };
        (window as unknown as { __vt: typeof record }).__vt = record;

        const original = document.startViewTransition?.bind(document);
        if (!original) return;

        Object.defineProperty(document, "startViewTransition", {
          configurable: true,
          value: (options?: Parameters<Document["startViewTransition"]>[0]) => {
            record.calls += 1;

            const source = document.querySelector(
              `[data-handoff-source="${id}"]`,
            );
            if (source) {
              record.sourceName = getComputedStyle(source).viewTransitionName;
            }

            if (!options) return original();
            if (typeof options === "function") return original(options);

            const update = options.update;
            if (!update) return original(options);

            return original({
              ...options,
              update: async () => {
                const result = update();
                await result;
                const target = document.querySelector(
                  '[data-handoff-target="aeon"]',
                );
                if (target) {
                  record.targetName =
                    getComputedStyle(target).viewTransitionName;
                }
              },
            });
          },
        });
      }, sourceId);

      await openLineup(page);
      await page.getByRole("link", { name, exact: true }).click();

      await expect(page).toHaveURL(new RegExp(`${AEON.path}$`));
      await expect(page.locator("[data-handoff-target]")).toBeVisible();

      // The View Transitions path owns the morph; the overlay never renders.
      await expect(page.locator("[data-handoff-overlay]")).toHaveCount(0);

      // ... and the morph is real: the same name on the source plate and the
      // destination hero is what pairs them. Invoking the API alone would pass
      // even if <ViewTransition> were misconfigured.
      const read = () =>
        page.evaluate(
          () =>
            (
              window as unknown as {
                __vt?: {
                  calls: number;
                  sourceName: string;
                  targetName: string;
                };
              }
            ).__vt ?? { calls: 0, sourceName: "", targetName: "" },
        );
      await expect.poll(async () => (await read()).calls).toBeGreaterThan(0);
      await expect
        .poll(async () => (await read()).sourceName)
        .toBe(`car-${sourceId}`);
      await expect
        .poll(async () => (await read()).targetName)
        .toBe(`car-${sourceId}`);
    });
  }

  test("a handoff after a plain navigation does not also play the page reveal", async ({
    page,
  }) => {
    await openLineup(page);
    await page
      .getByRole("navigation", { name: "Primary" })
      .getByRole("link", { name: "Models", exact: true })
      .click();
    await expect(page).toHaveURL(/\/models$/);
    await expect(page.locator(".page-reveal")).toBeVisible();

    const card = page.getByRole("link", { name: AEON.name, exact: true });
    await card.evaluate((element) => element.scrollIntoView({ block: "center" }));
    await card.click();
    await expect(page).toHaveURL(/\/models\/aeon$/);
    await expect(page.locator(".page-reveal")).toHaveCount(0);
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

  test("a second fallback handoff restarts from the clicked plate", async ({
    page,
  }) => {
    await page.addInitScript(() => {
      Object.defineProperty(document, "startViewTransition", {
        configurable: true,
        value: undefined,
      });
    });

    await page.goto("/models/aeon");
    // Let hydration finish: a click before it is a full navigation, and the
    // client-side handoff would never run.
    await page.waitForLoadState("networkidle");

    // First handoff: Aeon's next plate -> the Lucent hero.
    await page.locator("[data-next-model] a[data-handoff]").click();
    await expect(page).toHaveURL(/\/models\/lucent$/);
    const overlay = page.locator("[data-handoff-overlay]");
    await expect(overlay).toHaveAttribute("data-handoff-phase", "done", {
      timeout: 10_000,
    });
    // Remember the settled overlay node in the page, for identity later.
    await overlay.evaluate((element) => {
      (window as unknown as { __firstOverlay: Element }).__firstOverlay =
        element;
    });

    // Second handoff: Lucent's next plate -> the Meridian hero.
    // Activated from the keyboard: no hover scale, so the plate's rect is
    // stable between the measurement and the handoff capture. Park the mouse
    // first and let any lingering hover transition settle.
    const secondLink = page.locator("[data-next-model] a[data-handoff]");
    const secondSource = page.locator('[data-handoff-source="meridian"]');
    await secondSource.scrollIntoViewIfNeeded();
    await page.mouse.move(0, 0);
    await page.waitForTimeout(800);
    await secondLink.focus();
    const sourceBox = await secondSource.boundingBox();
    expect(sourceBox).not.toBeNull();

    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/\/models\/meridian$/);
    // The previous overlay can still say "done" before the next frame.
    // Wait for a new node before asserting its landing state.
    await expect
      .poll(() =>
        overlay.evaluate(
          (element) =>
            element ===
            (window as unknown as { __firstOverlay?: Element }).__firstOverlay,
        ),
      )
      .toBe(false);
    await expect(overlay).toHaveAttribute("data-handoff-phase", "done", {
      timeout: 10_000,
    });

    // ... and it was initialized from the plate that was clicked. The stored
    // rect is rounded to integers and focus may nudge the page a subpixel, so
    // allow a few px - the regression this guards is hundreds of px off.
    const from = (await overlay.getAttribute("data-handoff-from"))
      ?.split(" ")
      .map(Number);
    expect(from).toHaveLength(4);
    expect(Math.abs(from![0] - sourceBox!.x)).toBeLessThan(4);
    expect(Math.abs(from![1] - sourceBox!.y)).toBeLessThan(4);
    expect(Math.abs(from![2] - sourceBox!.width)).toBeLessThan(4);
    expect(Math.abs(from![3] - sourceBox!.height)).toBeLessThan(4);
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
    await expect(
      page.locator("[data-next-model] a[data-handoff]"),
    ).toHaveAttribute("href", "/models/aeon");
  });
});
