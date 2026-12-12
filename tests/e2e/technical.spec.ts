import { expect, test, type Page } from "@playwright/test";

/**
 * The technical, interior and numeric beats: Aerodynamics (5), the Cabin (6),
 * Performance (7).
 *
 * The guarantees:
 * 1. Aerodynamics pins and strokes the technical profile on scroll; its
 *    callouts are present.
 * 2. The Cabin plate opens its clip-path as it enters.
 * 3. Performance counts its figures up to the content values - never past them.
 * 4. Under reduced motion every beat is in its final state: no pin, no clip,
 *    final numbers, all annotations visible.
 * 5. The whole home page fits a 320px viewport without horizontal overflow.
 */

/** The counter's expected final text, formatted like the component's helper. */
async function expectedCounters(page: Page) {
  return page.locator("[data-counter]").evaluateAll((elements) =>
    elements.map((element) => {
      const target = Number((element as HTMLElement).dataset.target);
      const decimals = Number((element as HTMLElement).dataset.decimals ?? 0);
      return target.toLocaleString("en-US", {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
      });
    }),
  );
}

test.describe("technical beats", () => {
  test("aerodynamics pins and draws the profile on scroll", async ({
    page,
  }) => {
    await page.goto("/");

    const pin = page
      .locator(".pin-spacer")
      .filter({ has: page.locator("[data-aerodynamics-stage]") });
    await expect(pin).toHaveCount(1);

    // The callouts exist, one per annotation.
    await expect(page.locator("[data-callout]")).toHaveCount(3);

    const readDashoffset = () =>
      page
        .locator("[data-profile] path[data-draw='body']")
        .evaluate((element) =>
          parseFloat(getComputedStyle(element).strokeDashoffset),
        );

    // Before the pin the stroke is fully dashed off.
    const initial = await readDashoffset();
    expect(initial).toBeGreaterThan(100);

    const spacer = await pin.boundingBox();
    if (!spacer) throw new Error("aerodynamics pin spacer has no bounding box");
    await page.evaluate(
      (top) => window.scrollTo(0, top),
      spacer.y + spacer.height / 2,
    );

    // The body is complete by the time the car starts moving.
    await expect
      .poll(readDashoffset, { timeout: 10_000 })
      .toBeLessThan(initial / 2);
    await page.evaluate(
      (bottom) => window.scrollTo(0, bottom - innerHeight),
      spacer.y + spacer.height,
    );
    await expect(page.locator("[data-finish] img")).toBeInViewport();
    await expect(page.locator("[data-finish]")).toHaveCSS(
      "mask-position",
      "0% 0%",
    );
  });

  test("each wheel step reveals only a portion of the photograph in either direction", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1846, height: 976 });
    await page.goto("/");
    const stage = page.locator("[data-aerodynamics-stage]");
    const pin = page.locator(".pin-spacer").filter({ has: stage });
    await expect(page.locator("[data-boot]")).toHaveCount(0);
    const start = await pin.evaluate((el) => {
      const { top, height } = el.getBoundingClientRect();
      return Math.round(top + scrollY + (height - innerHeight) * 0.57);
    });
    await page.evaluate((y) => window.scrollTo(0, y), start);
    const revealed = () =>
      stage
        .locator("[data-finish]")
        .evaluate((el) => 100 - parseFloat(getComputedStyle(el).maskPosition));
    await expect.poll(revealed).toBeGreaterThan(10);
    const initial = await revealed();
    expect(initial).toBeLessThan(25);
    let previous = initial;
    let y = start;
    for (const delta of [120, 120, 120, -120, -120, -120]) {
      await page.mouse.wheel(0, delta);
      y += delta;
      await expect.poll(() => page.evaluate(() => scrollY)).toBe(y);
      const current = await revealed();
      const advance = (current - previous) * Math.sign(delta);
      expect(advance).toBeGreaterThan(5);
      expect(advance).toBeLessThan(10);
      previous = current;
    }
    expect(previous).toBeCloseTo(initial, 1);
  });

  test("the flow study returns to the same frame when scrubbed backwards", async ({
    page,
  }) => {
    await page.goto("/");
    const stage = page.locator("[data-aerodynamics-stage]");
    const rail = stage.getByRole("slider");
    await expect(page.locator("[data-boot]")).toHaveCount(0);
    await stage.getByRole("button", { name: "Airflow" }).click();
    await expect(rail).toHaveValue(/^32\.[12]$/);
    await expect(stage.locator("[data-airflow]")).toHaveCSS("opacity", "1");

    const frame = () =>
      stage.evaluate((el) => ({
        wheel: el.querySelector("[data-rotor]")?.getAttribute("transform"),
        stream: getComputedStyle(el.querySelector("[data-stream]")!)
          .strokeDashoffset,
        scroll: window.scrollY,
      }));
    const before = await frame();
    await rail.press("ArrowRight");
    await expect.poll(async () => (await frame()).wheel).not.toBe(before.wheel);
    expect((await frame()).stream).not.toBe(before.stream);
    await rail.press("ArrowLeft");
    await expect.poll(frame).toEqual(before);

    await rail.press("End");
    await expect(rail).toHaveValue("100");
    await expect(stage.getByRole("button", { name: "Finish" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await rail.press("Home");
    await expect(rail).toHaveValue("0");
    await expect(
      stage.getByRole("button", { name: "Outline" }),
    ).toHaveAttribute("aria-pressed", "true");
  });

  test("dragging the lineup moves the panels by the page scroll distance", async ({
    page,
  }) => {
    await page.goto("/");
    await expect(page.locator("[data-boot]")).toHaveCount(0);
    const rail = page.getByRole("slider", { name: "Browse the model lineup" });
    await rail.press("Home");
    await rail.click();
    const box = await rail.boundingBox();
    if (!box) throw new Error("lineup rail has no bounding box");
    const position = () =>
      page.locator("[data-lineup-track]").evaluate((el) => ({
        x: el.getBoundingClientRect().left,
        y: window.scrollY,
      }));
    const start = await position();
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.down();
    await page.mouse.move(box.x + box.width * 0.75, box.y + box.height / 2, {
      steps: 8,
    });
    await page.mouse.up();
    const end = await position();
    expect(end.y - start.y).toBeGreaterThan(100);
    expect(Math.abs(start.x - end.x - (end.y - start.y))).toBeLessThan(2);
  });

  // Enter the preload margin while the element is still below the viewport.
  async function approach(page: Page, selector: string) {
    await expect(page.locator("[data-boot]")).toHaveCount(0);
    await expect(
      page.locator(".pin-spacer [data-aerodynamics-stage]"),
    ).toHaveCount(1);
    await page.locator(selector).evaluate((el) => {
      window.scrollTo(
        0,
        el.getBoundingClientRect().top + scrollY - 1.3 * innerHeight,
      );
    });
  }

  test("the cabin plate opens its clip-path as it enters", async ({ page }) => {
    await page.goto("/");

    const plate = page.locator("[data-cabin-plate]");
    await expect(plate).toBeVisible();

    const readClip = () => plate.evaluate((element) => element.style.clipPath);
    await approach(page, "[data-cabin-plate]");
    await expect.poll(readClip).toBe("inset(44% 28% 53%)");

    // Scroll so the plate's centre passes the timeline's end (45% viewport).
    await plate.evaluate((element) => {
      const rect = element.getBoundingClientRect();
      const center = rect.top + window.scrollY + rect.height / 2;
      window.scrollTo(0, center - window.innerHeight * 0.4);
    });

    await expect.poll(readClip, { timeout: 10_000 }).toMatch(/inset\(0/);
  });

  test("the cabin fills and centers on wide screens and phones", async ({
    page,
  }) => {
    await page.goto("/");
    const plate = page.locator("[data-cabin-plate]");
    for (const [width, height] of [
      [1846, 976],
      [2560, 1080],
      [390, 844],
    ]) {
      await page.setViewportSize({ width, height });
      const bounds = await plate.evaluate((el) => {
        const rect = el.getBoundingClientRect();
        return [rect.left, rect.right, document.documentElement.clientWidth];
      });
      expect(bounds[0]).toBe(0);
      expect(bounds[1]).toBe(bounds[2]);
    }
  });

  test("performance counts up to the content figures", async ({ page }) => {
    await page.goto("/");

    const counters = page.locator("[data-counter]");
    await expect(counters).toHaveCount(4);

    const expected = await expectedCounters(page);
    await approach(page, "[data-performance]");
    await expect(counters.first()).toHaveText("0.0");
    await page
      .locator("[data-performance] dl")
      .first()
      .evaluate((element) => {
        // Past the timeline's end (the figures' bottom at 60% viewport).
        const rect = element.getBoundingClientRect();
        window.scrollTo(
          0,
          rect.bottom + window.scrollY - window.innerHeight * 0.5,
        );
      });

    // Each counter settles exactly on its formatted content value.
    for (let index = 0; index < expected.length; index++) {
      await expect
        .poll(() => counters.nth(index).textContent(), { timeout: 10_000 })
        .toBe(expected[index]);
    }
  });

  test("reduced motion shows every beat in its final state", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");

    // Aerodynamics: no pin, drawing complete, every callout visible.
    await expect(
      page.locator("[data-scroll-rail], [data-airflow]"),
    ).toHaveCount(0);
    await expect(
      page
        .locator(".pin-spacer")
        .filter({ has: page.locator("[data-aerodynamics-stage]") }),
    ).toHaveCount(0);
    await expect(
      page.locator("[data-profile] path[data-draw='body']"),
    ).not.toHaveAttribute("style", /stroke-dash/);
    const callouts = page.locator("[data-callout]");
    await expect(callouts).toHaveCount(3);
    for (let index = 0; index < 3; index++) {
      await expect(callouts.nth(index)).toBeVisible();
    }

    // Cabin: the plate is fully open, no clip applied by motion.
    await expect(page.locator("[data-cabin-plate]")).toHaveJSProperty(
      "style.clipPath",
      "",
    );

    // Performance: the final figures are the server-rendered text.
    const expected = await expectedCounters(page);
    const counters = page.locator("[data-counter]");
    for (let index = 0; index < expected.length; index++) {
      await expect(counters.nth(index)).toHaveText(expected[index]);
    }
  });

  test("the home page fits a 320px viewport without horizontal overflow", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    await page.goto("/");

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });
});
