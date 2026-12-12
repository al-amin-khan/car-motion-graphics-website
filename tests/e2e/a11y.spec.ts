import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

/**
 * Accessibility scan, tagged `@a11y` so CI can run it as a soft gate
 * (`--grep @a11y`) until the budgets are enforced in the final QA pass.
 */
for (const path of [
  "/",
  "/models",
  "/models/aeon",
  "/marque",
  "/reserve",
  "/this-route-does-not-exist",
]) {
  test(`@a11y ${path} has no detectable WCAG A/AA violations`, async ({
    page,
  }) => {
    await page.goto(path);

    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      // The oversized footer wordmark is pure decoration: aria-hidden, 6%
      // porcelain, no information. WCAG 1.4.3 exempts decoration, but axe's
      // contrast rule still measures any painted text.
      .exclude("footer [aria-hidden='true']")
      .analyze();

    expect(results.violations).toEqual([]);
  });
}
