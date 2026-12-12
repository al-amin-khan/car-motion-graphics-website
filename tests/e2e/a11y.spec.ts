import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

/**
 * Accessibility, tagged `@a11y` so CI can run it as a soft gate
 * (`--grep @a11y`) until the budgets are enforced in the final QA pass.
 *
 * Three layers:
 * 1. An axe scan of every public route, including a real unknown URL (the 404
 *    UI - not the /not-found dev route) and the home page under reduced motion,
 *    whose static composition shows a different set of elements.
 * 2. The reduced-motion walkthrough of the home page: every pinned/scrubbed
 *    beat must be in its final state, fully readable, with no pin space left
 *    behind and no dead space around the footer.
 * 3. Keyboard walkthroughs for the focus indicators axe cannot see (WCAG 2.4.7).
 */

const ROUTES = [
  "/",
  "/models",
  "/models/aeon",
  "/models/lucent",
  "/marque",
  "/reserve",
  // A real unknown URL: exactly the 404 a lost visitor sees, never the
  // dev-only /not-found route.
  "/this-route-does-not-exist",
] as const;

function scan(page: Page) {
  return new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    // The oversized footer wordmark is pure decoration: aria-hidden, 6%
    // porcelain, no information. WCAG 1.4.3 exempts decoration, but axe's
    // contrast rule still measures any painted text.
    .exclude("footer [aria-hidden='true']")
    .analyze();
}

for (const path of ROUTES) {
  test(`@a11y ${path} has no detectable WCAG A/AA violations`, async ({
    page,
  }) => {
    await page.goto(path);
    const results = await scan(page);
    expect(results.violations).toEqual([]);
  });
}

test("@a11y the home page under reduced motion has no detectable violations", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const results = await scan(page);
  expect(results.violations).toEqual([]);
});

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

/**
 * The reduced-motion walkthrough: with motion off every beat is in its final
 * state, nothing is clipped, and the page is ordinary flow - no pin spacers
 * (dead scroll space), no gap before the footer.
 */
test("@a11y reduced motion: every home beat is final, readable and unpinned", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");

  // The boot curtain never renders under reduced motion.
  await expect(page.locator("[data-boot]")).toHaveCount(0);

  // No pin spacers anywhere: no dead scroll space.
  await expect(page.locator(".pin-spacer")).toHaveCount(0);

  const beats = [
    "[data-arrival]",
    "[data-manifesto]",
    "[data-lineup]",
    "[data-aerodynamics]",
    "[data-cabin]",
    "[data-performance]",
    "[data-invitation]",
  ] as const;
  for (const beat of beats) {
    await expect(page.locator(beat), `beat ${beat}`).toHaveCount(1);
  }

  // Arrival: no plate wipe, headline unmasked at rest.
  await expect(page.locator("[data-hero-media]")).toHaveJSProperty(
    "style.clipPath",
    "",
  );
  await expect(page.locator("[data-arrival] h1")).toBeVisible();

  // Manifesto, Invitation and the hero headline: every mask sits at rest.
  const masks = page.locator("[data-mask-inner]");
  expect(await masks.count()).toBeGreaterThan(0);
  const maskTransforms = await masks.evaluateAll((elements) =>
    elements.map((element) => (element as HTMLElement).style.transform),
  );
  expect(maskTransforms.every((transform) => transform === "")).toBe(true);

  // Lineup: no track translation, every panel in flow, the index link present.
  await expect(page.locator("[data-lineup-track]")).toHaveJSProperty(
    "style.transform",
    "",
  );
  const panels = page.locator("[data-lineup-card]");
  await expect(panels).toHaveCount(4);
  for (let index = 0; index < 4; index++) {
    await expect(panels.nth(index)).toBeVisible();
  }
  await expect(
    page.getByRole("link", { name: "View all models" }),
  ).toBeVisible();

  // Aerodynamics: drawing complete, every callout visible.
  await expect(
    page.locator("[data-profile] path[data-draw='body']"),
  ).not.toHaveAttribute("style", /stroke-dash/);
  const callouts = page.locator("[data-callout]");
  await expect(callouts).toHaveCount(3);
  for (let index = 0; index < 3; index++) {
    await expect(callouts.nth(index)).toBeVisible();
  }

  // Cabin: the plate is fully open.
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

  // Invitation: CTA visible and the champagne rule in its final full-width
  // state (no inline transform from GSAP).
  await expect(page.locator("[data-invitation-cta]")).toBeVisible();
  await expect(page.locator("[data-invitation-rule]")).toHaveJSProperty(
    "style.transform",
    "",
  );

  // Walk every beat: it must be reachable by scrolling and nothing may be
  // clipped vertically by the section's overflow.
  for (const beat of beats) {
    const section = page.locator(beat);
    await section.scrollIntoViewIfNeeded();
    await expect(section).toBeVisible();
    const clipped = await section.evaluate(
      (element) => element.scrollHeight - element.clientHeight,
    );
    expect(clipped, `vertical clipping in ${beat}`).toBeLessThanOrEqual(1);
  }

  // No dead space at the end: the footer follows the last beat and the
  // document ends with it.
  const tail = await page.evaluate(() => {
    const invitation = document.querySelector("[data-invitation]");
    const footer = document.querySelector("footer");
    if (!invitation || !footer) throw new Error("missing invitation or footer");
    const footerTop = footer.getBoundingClientRect().top;
    const invitationBottom = invitation.getBoundingClientRect().bottom;
    const documentBottom = footer.getBoundingClientRect().bottom + window.scrollY;
    return {
      gap: footerTop - invitationBottom,
      afterFooter: document.documentElement.scrollHeight - documentBottom,
    };
  });
  expect(Math.abs(tail.gap)).toBeLessThanOrEqual(1);
  expect(tail.afterFooter).toBeLessThanOrEqual(2);
});

/**
 * Tabs until the active element matches `selector`. Real keyboard presses, so
 * :focus-visible reflects genuine keyboard modality.
 */
async function tabUntil(page: Page, selector: string, maxTabs = 80) {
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

/** The computed outline of the first element matching `selector`. */
async function outlineOf(page: Page, selector: string) {
  return page.locator(selector).first().evaluate((element) => {
    const style = getComputedStyle(element);
    return { style: style.outlineStyle, width: style.outlineWidth };
  });
}

test("@a11y keyboard focus on a model card is visible", async ({ page }) => {
  await page.goto("/models");
  await tabUntil(page, "[data-model-link]");

  const outline = await outlineOf(page, "[data-model-card]");
  expect(outline.style).not.toBe("none");
  expect(parseFloat(outline.width)).toBeGreaterThan(0);
});

test("@a11y keyboard focus on a trim radio is visible", async ({ page }) => {
  await page.goto("/models/aeon");
  await tabUntil(page, "input[name^='trim-']");

  const outline = await page
    .locator("input[name^='trim-']")
    .first()
    .evaluate((input) => {
      const label = input.closest("label");
      if (!label) throw new Error("trim radio has no label");
      const style = getComputedStyle(label);
      return { style: style.outlineStyle, width: style.outlineWidth };
    });
  expect(outline.style).not.toBe("none");
  expect(parseFloat(outline.width)).toBeGreaterThan(0);
});

test("@a11y keyboard focus on a lineup panel is visible", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await tabUntil(page, "[data-lineup-panel]");

  const outline = await outlineOf(page, "[data-lineup-card]");
  expect(outline.style).not.toBe("none");
  expect(parseFloat(outline.width)).toBeGreaterThan(0);
});

test("@a11y the reserve error summary is focused, not a live region", async ({
  page,
}) => {
  await page.goto("/reserve");
  await page.getByRole("button", { name: "Request reservation" }).click();

  const summary = page.locator("[data-error-summary]");
  await expect(summary).toBeFocused();
  // Focused and role=alert would announce the same errors twice.
  await expect(summary).not.toHaveAttribute("role", "alert");
});
