import { expect, test, type Locator } from "@playwright/test";

/**
 * The Lineup - beat 4 of the home choreography.
 *
 * The guarantees:
 * 1. Four panels, one per model, each an accessible link to its model page.
 * 2. Keyboard Tab reaches every panel link, in DOM order - the horizontal
 *    track must never trap focus off-screen.
 * 3. With motion allowed the section pins; under reduced motion it does not,
 *    and the panels stack vertically, all visible (no dead scroll space).
 */

const PANELS = [
  { name: "Aeon, Hypercar", href: "/models/aeon" },
  { name: "Lucent, Sedan", href: "/models/lucent" },
  { name: "Meridian, SUV", href: "/models/meridian" },
  { name: "Vesper, Grand Tourer", href: "/models/vesper" },
] as const;

async function panelBox(panel: Locator) {
  const box = await panel.boundingBox();
  if (!box) throw new Error("lineup panel has no bounding box");
  return box;
}

test.describe("lineup", () => {
  test("shows four model panels as accessible links to the model pages", async ({
    page,
  }) => {
    await page.goto("/");

    await expect(page.locator("[data-lineup]")).toBeVisible();
    await expect(page.locator("[data-lineup-panel]")).toHaveCount(
      PANELS.length,
    );

    for (const panel of PANELS) {
      const link = page.getByRole("link", { name: panel.name, exact: true });
      await expect(link).toBeVisible();
      await expect(link).toHaveAttribute("href", panel.href);
    }
  });

  test("keyboard Tab reaches every panel link in DOM order", async ({
    page,
  }) => {
    await page.goto("/");

    // Let the boot curtain finish so its Skip button cannot steal the tab order.
    await expect(page.locator("[data-boot]")).toHaveCount(0, {
      timeout: 10_000,
    });

    const reached: string[] = [];
    for (let press = 0; press < 40 && reached.length < PANELS.length; press++) {
      await page.keyboard.press("Tab");
      const label = await page.evaluate(
        () => document.activeElement?.getAttribute("aria-label") ?? "",
      );
      if (PANELS.some((panel) => panel.name === label)) reached.push(label);
    }

    expect(reached).toEqual(PANELS.map((panel) => panel.name));
  });

  test("pins the lineup and moves the track horizontally when motion is allowed", async ({
    page,
  }) => {
    await page.goto("/");

    const pin = page
      .locator(".pin-spacer")
      .filter({ has: page.locator("[data-lineup]") });
    await expect(pin).toHaveCount(1);

    const track = page.locator("[data-lineup-track]");
    const readX = () =>
      track.evaluate((element) => {
        const transform = getComputedStyle(element).transform;
        return transform === "none"
          ? 0
          : new DOMMatrixReadOnly(transform).m41;
      });

    // At the top of the page the pinned track has not moved yet.
    expect(Math.abs(await readX())).toBeLessThan(1);

    const spacer = await pin.boundingBox();
    if (!spacer) throw new Error("lineup pin spacer has no bounding box");
    await page.evaluate(
      (top) => window.scrollTo(0, top),
      spacer.y + spacer.height / 2,
    );

    // Halfway through the pin the track has travelled left (scrub lags, so poll).
    await expect
      .poll(async () => readX(), { timeout: 10_000 })
      .toBeLessThan(-20);
  });

  test("reduced motion stacks the panels vertically, all visible, no pin", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");

    const cards = page.locator("[data-lineup-card]");
    await expect(cards).toHaveCount(PANELS.length);
    for (let index = 0; index < PANELS.length; index++) {
      await expect(cards.nth(index)).toBeVisible();
    }

    // No pin spacer: the static states variant must not leave dead scroll space.
    await expect(
      page.locator(".pin-spacer").filter({ has: page.locator("[data-lineup]") }),
    ).toHaveCount(0);

    // Stacked: each card starts below the previous one, sharing one column.
    const boxes = [];
    for (let index = 0; index < PANELS.length; index++) {
      boxes.push(await panelBox(cards.nth(index)));
    }
    for (let index = 1; index < boxes.length; index++) {
      expect(boxes[index].y).toBeGreaterThanOrEqual(
        boxes[index - 1].y + boxes[index - 1].height,
      );
      expect(Math.abs(boxes[index].x - boxes[0].x)).toBeLessThan(1);
    }
  });
});
