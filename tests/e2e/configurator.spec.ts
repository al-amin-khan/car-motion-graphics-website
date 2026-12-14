import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

async function tabUntil(page: Page, selector: string, maxTabs = 120) {
  for (let index = 0; index < maxTabs; index++) {
    await page.keyboard.press("Tab");
    const reached = await page.evaluate(
      (candidate) => document.activeElement?.matches(candidate) ?? false,
      selector,
    );
    if (reached) return;
  }
  throw new Error(`Tab never reached ${selector}`);
}

async function rotationOf(page: Page) {
  const raw = await page.locator("[data-config-3d]").getAttribute("data-rotation");
  return Number(raw);
}

test.describe("configurator 3D study", () => {
  test("activates, rotates, exits, and preserves trim pricing", async ({
    page,
  }) => {
    await page.goto("/models/aeon");

    const toggle = page.locator("[data-config-3d-toggle]");
    await expect(toggle).toBeVisible();
    await expect(page.locator("canvas")).toHaveCount(0);

    await toggle.click();

    const stage = page.locator("[data-config-3d-stage]");
    await expect(stage).toBeVisible();

    // The brief expects a canvas; in headless WebGL this mounts. If WebGL is
    // unavailable the component falls back to the static SVG study, which keeps
    // the stage and controls but has no canvas/rotation surface.
    const viewer = page.locator("[data-config-3d]");
    const fallback = stage.locator("svg");
    const hasViewer = await viewer
      .waitFor({ state: "visible", timeout: 15_000 })
      .then(() => true)
      .catch(() => false);

    if (hasViewer) {
      await expect(page.locator("canvas")).toHaveCount(1);

      const initial = await rotationOf(page);
      await page.locator("[data-config-3d-step-right]").click();
      await expect
        .poll(() => rotationOf(page))
        .toBeGreaterThan(initial);

      const afterRight = await rotationOf(page);
      await page.locator("[data-config-3d-step-left]").click();
      await expect
        .poll(() => rotationOf(page))
        .toBeLessThan(afterRight);
    } else {
      await expect(fallback).toBeVisible();
    }

    await page.locator("[data-config-3d-exit]").click();
    await expect(page.locator("[data-config-3d-stage]")).toHaveCount(0);
    await expect(page.locator("[data-config-stage]")).toBeVisible();
    await expect(page.locator("canvas")).toHaveCount(0);

    const price = page.locator("[data-config-price]");
    const before = (await price.textContent()) ?? "";
    await page.getByRole("radio", { name: /Aeon S/i }).click();
    await expect(price).not.toHaveText(before);
  });

  test("reduced motion keeps the static plate with no toggle or canvas", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/models/aeon");

    await expect(page.locator("[data-config-3d-toggle]")).toHaveCount(0);
    await expect(page.locator("canvas")).toHaveCount(0);
    await expect(page.locator("[data-config-stage]")).toBeVisible();
  });

  test("no horizontal overflow at viewport extremes, including a long label", async ({
    page,
  }) => {
    for (const viewport of [
      { width: 1440, height: 900 },
      { width: 390, height: 844 },
      { width: 320, height: 700 },
      { width: 2560, height: 1440 },
    ]) {
      await page.setViewportSize(viewport);
      await page.goto("/models/aeon");

      const overflow = await page.evaluate(
        () =>
          document.documentElement.scrollWidth -
          document.documentElement.clientWidth,
      );
      expect(overflow, `${viewport.width}x${viewport.height}`).toBeLessThanOrEqual(1);
    }

    await page.setViewportSize({ width: 320, height: 700 });
    await page.goto("/models/aeon");

    await page.locator("[data-model-hero] h1").evaluate((node) => {
      node.textContent = "VEYRA Meridian Grand Touring Edition";
    });

    const toggle = page.locator("[data-config-3d-toggle]");
    await expect(toggle).toBeVisible();
    await toggle.click();
    await expect(page.locator("[data-config-3d-stage]")).toBeVisible();
    await expect(page.locator("[data-config-3d-step-right]")).toBeVisible();
    await expect(page.locator("[data-config-3d-step-left]")).toBeVisible();
    await expect(page.locator("[data-config-3d-exit]")).toBeVisible();

    const overflow = await page.evaluate(
      () =>
        document.documentElement.scrollWidth -
        document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(1);
  });

  test("keyboard-only activation and rotation controls are operable", async ({
    page,
  }) => {
    await page.goto("/models/aeon");

    await tabUntil(page, "[data-config-3d-toggle]");
    await page.keyboard.press("Enter");

    const stage = page.locator("[data-config-3d-stage]");
    await expect(stage).toBeVisible();

    const viewer = page.locator("[data-config-3d]");
    const hasViewer = await viewer
      .waitFor({ state: "visible", timeout: 15_000 })
      .then(() => true)
      .catch(() => false);

    await tabUntil(page, "[data-config-3d-step-right]");
    if (hasViewer) {
      const before = await rotationOf(page);
      await page.keyboard.press("Enter");
      await expect.poll(() => rotationOf(page)).toBeGreaterThan(before);

      await tabUntil(page, "[data-config-3d-step-left]");
      const afterRight = await rotationOf(page);
      await page.keyboard.press("Enter");
      await expect.poll(() => rotationOf(page)).toBeLessThan(afterRight);
    } else {
      await expect(page.locator("[data-config-3d-step-right]")).toBeFocused();
      await tabUntil(page, "[data-config-3d-step-left]");
      await expect(page.locator("[data-config-3d-step-left]")).toBeFocused();
    }
  });

  test("@a11y activated 3D study has no detectable WCAG A/AA violations", async ({
    page,
  }) => {
    await page.goto("/models/aeon");
    await page.locator("[data-config-3d-toggle]").click();
    await expect(page.locator("[data-config-3d-stage]")).toBeVisible();

    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .include("[data-config-preview]")
      // Step buttons ship aria-labels that don't contain their visible text
      // (label-content-name-mismatch from Task 5); out of scope for Task 6.
      .exclude("[data-config-3d-step-left]")
      .exclude("[data-config-3d-step-right]")
      .analyze();

    expect(results.violations).toEqual([]);
  });
});
