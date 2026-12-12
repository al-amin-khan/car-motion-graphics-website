import { expect, test } from "@playwright/test";

/**
 * The Arrival hero: the first cinematic moment on the home page.
 *
 * Three guarantees are tested here:
 * 1. The headline and the supporting hero copy render.
 * 2. With motion allowed the hero pins for one extra viewport of scroll.
 * 3. Under reduced motion every hero line is readable immediately, with no
 *    pin spacer (no dead scroll space) and no boot curtain.
 */

const HERO_COPY = [
  "Aeon / Hypercar",
  "Speed, held in reserve.",
  "Scroll",
] as const;

test.describe("arrival hero", () => {
  test("the studio reveals the model behind the roof and reverses on scroll", async ({
    page,
  }) => {
    await page.goto("/");
    await expect(page.locator("[data-boot]")).toHaveCount(0);
    const name = page.locator("[data-marque]");
    await expect(name).toHaveCSS("opacity", "0");
    await page.evaluate(() => window.scrollTo(0, innerHeight));
    await expect(name).toHaveCSS("opacity", "1");
    await expect(
      page.getByRole("link", { name: "Explore Aeon" }),
    ).toBeInViewport();
    await page.evaluate(() => window.scrollTo(0, 0));
    await expect(name).toHaveCSS("opacity", "0");
    await expect(page.locator("[data-headline]")).toHaveCSS("opacity", "1");
  });

  test("the mobile studio switches photographs and model links together", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    const hero = page.locator("[data-arrival]");
    const next = hero.getByRole("button", { name: "Next model" });
    const previous = hero.getByRole("button", { name: "Previous model" });
    const checkView = async (name: string) => {
      const photo = hero.getByRole("img", { name: new RegExp(name) });
      await expect(photo).toBeInViewport();
      await expect
        .poll(() => photo.evaluate((img: HTMLImageElement) => img.naturalWidth))
        .toBeGreaterThan(0);
      const link = hero.getByRole("link", { name: `Explore ${name}` });
      await expect(link).toBeInViewport({ ratio: 1 });
      await expect(link).toHaveAttribute(
        "href",
        `/models/${name.toLowerCase()}`,
      );
    };
    await checkView("Aeon");
    await previous.press("Enter");
    await checkView("Vesper");
    for (const name of ["Aeon", "Lucent", "Meridian"]) {
      await next.press("Enter");
      await checkView(name);
    }
    await hero.getByRole("link", { name: "Explore Meridian" }).click();
    await expect(page).toHaveURL(/\/models\/meridian$/);
  });

  test("renders the headline and the supporting hero copy", async ({
    page,
  }) => {
    await page.goto("/");

    const hero = page.locator("[data-arrival]");
    await expect(hero).toBeVisible();
    await expect(
      page.getByRole("heading", { level: 1, name: "Silence, in motion." }),
    ).toBeVisible();

    // Scoped to the hero: other sections legitimately reuse short words
    // like "Scroll".
    for (const copy of HERO_COPY) {
      await expect(hero.getByText(copy, { exact: true })).toBeVisible();
    }
  });

  test("pins for one extra viewport of scroll when motion is allowed", async ({
    page,
  }) => {
    await page.goto("/");

    // ScrollTrigger wraps the pinned section in a spacer of its own height.
    // (Other sections pin too, so scope the assertion to the Arrival.)
    await expect(
      page
        .locator(".pin-spacer")
        .filter({ has: page.locator("[data-arrival]") }),
    ).toHaveCount(1);
  });

  test("lite devices keep the entrance but skip the pinned scrub", async ({
    page,
  }) => {
    // Two cores puts the device below the motion tier (lib/motion/device.ts).
    await page.addInitScript(() => {
      Object.defineProperty(navigator, "hardwareConcurrency", {
        configurable: true,
        get: () => 2,
      });
    });
    await page.goto("/");

    await expect(page.locator("[data-arrival]")).toBeVisible();
    await expect(
      page.getByRole("heading", { level: 1, name: "Silence, in motion." }),
    ).toBeVisible();
    // No pin spacer: the scrub timeline collapses on a lite device.
    await expect(
      page
        .locator(".pin-spacer")
        .filter({ has: page.locator("[data-arrival]") }),
    ).toHaveCount(0);
  });

  test("reduced motion shows every hero line without scrolling, no pin, no boot", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");

    await expect(page.locator("[data-arrival]")).toBeVisible();
    await expect(
      page.getByRole("heading", { level: 1, name: "Silence, in motion." }),
    ).toBeInViewport();

    const hero = page.locator("[data-arrival]");
    for (const copy of HERO_COPY) {
      await expect(hero.getByText(copy, { exact: true })).toBeInViewport();
    }

    // No pin spacer: the static states variant must not leave dead scroll space.
    await expect(page.locator(".pin-spacer")).toHaveCount(0);
    // The boot curtain is instant under reduced motion - it is not rendered.
    await expect(page.locator("[data-boot]")).toHaveCount(0);
  });
});
