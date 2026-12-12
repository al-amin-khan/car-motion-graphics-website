import { expect, test } from "@playwright/test";

/**
 * The closing beats: the Light Field (8) and the Invitation (9).
 *
 * The guarantees:
 * 1. The Light Field always has an intentional static composition under it -
 *    the same frame reduced-motion users, lite devices and no-WebGL browsers
 *    get - while the canvas host only exists when motion is allowed.
 * 2. Under reduced motion no canvas mounts: the field is a still image.
 * 3. The invitation is fully readable under reduced motion and its CTA points
 *    at /reserve.
 * 4. The home page closes on the Invitation, followed by the footer's
 *    decorative, viewport-clipped wordmark.
 */

test.describe("light field and invitation", () => {
  test("reduced motion shows a static field and a readable invitation", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");

    // The field: the static composition, never a canvas.
    await expect(page.locator("[data-light-field]")).toBeVisible();
    await expect(page.locator("[data-static-light-field]")).toBeVisible();
    await expect(page.locator("[data-light-field] canvas")).toHaveCount(0);

    // The invitation: headline in its final state, CTA present and pointing
    // at the reserve route.
    const invitation = page.locator("[data-invitation]");
    await invitation.scrollIntoViewIfNeeded();
    await expect(
      invitation.getByRole("heading", { name: "Silence, reserved." }),
    ).toBeVisible();
    const reserve = invitation.getByRole("link", { name: "Reserve yours" });
    await expect(reserve).toBeVisible();
    await expect(reserve).toHaveAttribute("href", "/reserve");
  });

  test("with motion allowed the light field mounts a canvas host", async ({
    page,
  }) => {
    await page.goto("/");

    // The host is the mount seam: whether WebGL actually starts depends on
    // the device, but the host (and the static base under it) always exist.
    await expect(
      page.locator("[data-light-field] [data-canvas-host]"),
    ).toHaveCount(1);
    await expect(page.locator("[data-static-light-field]")).toBeVisible();
  });

  test("the page closes on the invitation, then the clipped wordmark", async ({
    page,
  }) => {
    await page.goto("/");

    // The invitation is the last section of the showpiece.
    const lastSection = page.locator("main > section").last();
    await expect(lastSection).toHaveAttribute("data-invitation", "");

    // The footer's oversized wordmark is decoration: aria-hidden, inside an
    // overflow-hidden box, pushed off the bottom edge.
    const wordmark = page.locator("footer [aria-hidden='true'] svg");
    await expect(wordmark).toHaveCount(1);
    const clipped = await wordmark.evaluate((element) => {
      const container = element.parentElement;
      if (!container) return false;
      return (
        getComputedStyle(container).overflow === "hidden" &&
        element.getBoundingClientRect().bottom > container.getBoundingClientRect().bottom
      );
    });
    expect(clipped).toBe(true);
  });
});
