import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

async function approach(page: Page) {
  await page.locator("[data-config-stage]").evaluate((node) =>
    node.scrollIntoView({ block: "center", behavior: "instant" }),
  );
}

async function rotationOf(page: Page) {
  const raw = await page.locator("[data-config-3d]").getAttribute("data-rotation");
  return Number(raw);
}

test("Aeon orbit decodes all eight photographs and wraps without WebGL", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/models/aeon");
  const orbit = page.locator("[data-orbit-viewer]");
  const next = orbit.locator("[data-orbit-next]");
  await next.scrollIntoViewIfNeeded();
  for (let i = 0; i < 8; i++) {
    const photo = orbit.locator(`[data-orbit-frame="${i}"]:not([aria-hidden]) img`);
    await expect(photo).toBeVisible();
    await photo.evaluate((image: HTMLImageElement) => image.decode());
    await expect(photo).toHaveAttribute("src", new RegExp(`aeon-${String(i * 45).padStart(3, "0")}-`));
    await next.click();
  }
  await expect(orbit.getByText("01 / 08")).toBeVisible();
  await next.press("ArrowLeft");
  await expect(orbit.getByText("08 / 08")).toBeVisible();
  await expect(page.locator("canvas")).toHaveCount(0);
});

test.describe("default 3D configurator", () => {
  test.beforeEach(async ({ page }) => {
    // Keep the desktop and narrow-screen checks independent of CI's CPU count.
    await page.addInitScript(() => {
      Object.defineProperty(navigator, "hardwareConcurrency", { value: 8 });
      Object.defineProperty(navigator, "deviceMemory", { value: 8 });
    });
  });

  for (const slug of ["aeon", "lucent", "meridian", "vesper"]) {
    test(`${slug} loads its own GLB on approach and rotates without activation`, async ({ page }) => {
      const loads: string[] = [];
      page.on("response", (response) => {
        if (response.url().endsWith(".glb")) {
          loads.push(response.status() + " " + new URL(response.url()).pathname);
        }
      });
      await page.goto(`/models/${slug}`);
      await expect(page.locator("[data-config-3d-toggle], canvas")).toHaveCount(0);
      expect(loads).toEqual([]);
      await approach(page);
      const stage = page.locator("[data-config-3d-stage]");
      const right = stage.getByRole("button", { name: "Rotate right" });
      await expect(right).toBeVisible({ timeout: 15000 });
      await expect(stage.locator("canvas")).toBeVisible();
      const bounds = (await stage.boundingBox())!;
      expect(bounds.width).toBeGreaterThan(page.viewportSize()!.width * .9);
      expect(loads).toEqual([`200 /media/models/${slug}/${slug}.glb`]);
      await right.click();
      await expect.poll(() => rotationOf(page)).toBeGreaterThan(0);
      await right.press("ArrowLeft");
      await expect.poll(() => rotationOf(page)).toBe(0);
      const price = page.locator("[data-config-price]");
      const before = await price.innerText();
      await page.getByRole("group", { name: "Paint" }).getByRole("button").last().click();
      await page.getByText("Aero", { exact: true }).click();
      await page.locator("[data-config-preview] fieldset").first().getByRole("radio").nth(1).click();
      await expect(price).not.toHaveText(before);
      await expect(stage.locator("canvas")).toBeVisible();
      expect(loads).toHaveLength(1);
    });
  }

  test("failed GLB keeps the paint photos and working controls", async ({ page }) => {
    await page.route("**/aeon.glb", (route) => route.abort());
    await page.goto("/models/aeon");
    await approach(page);
    const section = page.locator("[data-config-preview]");
    await expect(section.getByRole("status")).toContainText("3D unavailable", { timeout: 15000 });
    await expect(section.locator("canvas, [data-config-3d-step-left]")).toHaveCount(0);
    await section.getByRole("button", { name: "Champagne Mist" }).click();
    await expect(section.getByRole("img", { name: /Champagne Mist/ })).toBeVisible();
  });

  test("reduced motion keeps the static plate with no toggle or canvas", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/models/aeon");

    await approach(page);
    await expect(page.locator("[data-config-3d-stage]")).toHaveCount(0);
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

    await approach(page);
    await expect(page.locator("[data-config-3d-step-right]")).toBeVisible({ timeout: 15000 });
    const bounds = (await page.locator("[data-config-3d-stage]").boundingBox())!;
    expect(bounds.width).toBeGreaterThanOrEqual(318);
    await expect(page.locator("[data-config-3d-step-left]")).toBeVisible();

    const overflow = await page.evaluate(
      () =>
        document.documentElement.scrollWidth -
        document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(1);
  });

  test("keyboard and drag both rotate the same scene", async ({ page }) => {
    await page.goto("/models/aeon");
    await approach(page);
    const stage = page.locator("[data-config-3d-stage]");
    const left = stage.getByRole("button", { name: "Rotate left" });
    await expect(left).toBeVisible({ timeout: 15000 });
    await left.focus();
    await page.keyboard.press("Tab");
    await expect(stage.getByRole("button", { name: "Rotate right" })).toBeFocused();
    await page.keyboard.press("ArrowLeft");
    await expect.poll(() => rotationOf(page)).toBeLessThan(0);
    const viewer = page.locator("[data-config-3d]");
    await viewer.hover();
    await page.mouse.down();
    const box = (await viewer.boundingBox())!;
    await page.mouse.move(box.x + box.width * .9, box.y + box.height / 2, { steps: 5 });
    await page.mouse.up();
    await expect.poll(() => rotationOf(page)).toBeGreaterThan(0);
  });

  test("@a11y default 3D view passes WCAG A/AA", async ({ page }) => {
    await page.goto("/models/aeon");
    await approach(page);
    await expect(page.locator("[data-config-3d-step-left]")).toBeVisible({ timeout: 15000 });

    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .include("[data-config-preview]")
      .analyze();

    expect(results.violations).toEqual([]);
  });
});
