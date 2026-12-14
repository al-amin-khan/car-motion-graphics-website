import { expect, test, type Locator, type Page } from "@playwright/test";

/**
 * The Reserve page - the front-end reservation experience.
 *
 * The guarantees:
 * 1. The model select offers every model from the repository, in lineup order.
 * 2. An empty submit renders an error summary, focuses it, marks each required
 *    field `aria-invalid` and links every message to its field through
 *    `aria-describedby`.
 * 3. Summary links move focus to the field they describe.
 * 4. A malformed email gets the email-specific message, not the generic one.
 * 5. Correcting a field clears its error without a resubmit.
 * 6. A valid submit shows the static confirmation state with the submitted
 *    details, focuses the confirmation heading and removes the form.
 * 7. "Start another request" restores an empty form with focus on the first
 *    field.
 * 8. Reduced motion leaves the Marque and Reserve type in its final state.
 * 9. Both pages fit a 320px viewport without horizontal overflow.
 * 10. `?model=<slug>` pre-selects that model; an unknown slug is ignored.
 */

/** Validation lives in React Hook Form, so wait for the client handlers. */
async function openReserve(page: Page) {
  await page.goto("/reserve");
  await expect(page.locator("[data-reserve-ready]")).toBeVisible();
}

/** Every id in `aria-describedby`, resolved to its visible text. */
async function describedText(field: Locator): Promise<string> {
  return field.evaluate((element) => {
    const ids = (element.getAttribute("aria-describedby") ?? "")
      .split(/\s+/)
      .filter(Boolean);
    return ids
      .map((id) => document.getElementById(id)?.textContent?.trim() ?? "")
      .join(" ");
  });
}

const FIELD_ERRORS = [
  { label: "Name", message: "Enter your name." },
  { label: "Email", message: "Enter your email address." },
  { label: "Model", message: "Choose a model." },
] as const;

test.describe("reserve", () => {
  test("offers every model from the repository in lineup order", async ({
    page,
  }) => {
    const response = await page.goto("/reserve");
    expect(response?.status()).toBe(200);
    await expect(page.locator("[data-reserve-ready]")).toBeVisible();

    const select = page.getByLabel("Model", { exact: true });
    await expect(select).toBeVisible();

    const options = select.locator("option");
    const values = await options.evaluateAll((elements) =>
      elements.map((element) => (element as HTMLOptionElement).value),
    );
    expect(values).toEqual(["", "aeon", "lucent", "meridian", "vesper"]);
    await expect(options.nth(0)).toHaveText("Select a model");
    await expect(options.nth(1)).toHaveText("Aeon");
    await expect(options.nth(4)).toHaveText("Vesper");
  });

  test("an empty submit surfaces the accessible error summary", async ({
    page,
  }) => {
    await openReserve(page);
    await page.getByRole("button", { name: "Request reservation" }).click();

    const summary = page.locator("[data-error-summary]");
    await expect(summary).toBeVisible();
    await expect(summary).toBeFocused();
    await expect(
      summary.getByRole("heading", {
        name: "Your reservation needs attention",
      }),
    ).toBeVisible();

    for (const { label, message } of FIELD_ERRORS) {
      const field = page.getByLabel(label, { exact: true });
      await expect(field).toHaveAttribute("aria-invalid", "true");

      const id = await field.getAttribute("id");
      const summaryLink = summary.getByRole("link", { name: message });
      await expect(summaryLink).toHaveAttribute("href", `#${id}`);
      await expect.poll(() => describedText(field)).toContain(message);

      // The message is a real element with the id the field describes.
      const describedBy = await field.getAttribute("aria-describedby");
      const errorIds = (describedBy ?? "").split(/\s+/).filter(Boolean);
      const errorId = errorIds.find((candidate) => candidate.endsWith("-error"));
      expect(errorId).toBeTruthy();
      await expect(page.locator(`#${errorId}`)).toHaveText(message);
    }

    // The optional message field is not flagged.
    await expect(
      page.getByLabel("Message", { exact: true }),
    ).not.toHaveAttribute("aria-invalid", "true");
  });

  test("summary links move focus to the field they describe", async ({
    page,
  }) => {
    await openReserve(page);
    await page.getByRole("button", { name: "Request reservation" }).click();

    const summary = page.locator("[data-error-summary]");
    for (const { label, message } of FIELD_ERRORS) {
      await summary.getByRole("link", { name: message }).click();
      await expect(page.getByLabel(label, { exact: true })).toBeFocused();
    }
  });

  test("a malformed email gets the email-specific message", async ({
    page,
  }) => {
    await openReserve(page);
    await page.getByLabel("Name", { exact: true }).fill("Ada Lovelace");
    await page.getByLabel("Email", { exact: true }).fill("not-an-email");
    await page
      .getByLabel("Model", { exact: true })
      .selectOption({ label: "Aeon" });
    await page.getByRole("button", { name: "Request reservation" }).click();

    const email = page.getByLabel("Email", { exact: true });
    await expect(email).toHaveAttribute("aria-invalid", "true");
    await expect.poll(() => describedText(email)).toContain(
      "Enter a valid email address.",
    );
    await expect(
      page.getByLabel("Name", { exact: true }),
    ).not.toHaveAttribute("aria-invalid", "true");
    await expect(
      page.getByLabel("Model", { exact: true }),
    ).not.toHaveAttribute("aria-invalid", "true");
  });

  test("a whitespace-only name is rejected", async ({ page }) => {
    await openReserve(page);
    await page.getByLabel("Name", { exact: true }).fill("   ");
    await page.getByLabel("Email", { exact: true }).fill("ada@example.com");
    await page
      .getByLabel("Model", { exact: true })
      .selectOption({ label: "Aeon" });
    await page.getByRole("button", { name: "Request reservation" }).click();

    const summary = page.locator("[data-error-summary]");
    await expect(summary).toBeVisible();
    await expect(summary).toBeFocused();
    await expect(
      summary.getByRole("link", { name: "Enter your name." }),
    ).toBeVisible();
    await expect(page.getByLabel("Name", { exact: true })).toHaveAttribute(
      "aria-invalid",
      "true",
    );
    await expect(page.locator("[data-reserve-confirmation]")).toHaveCount(0);
  });

  test("correcting a field clears its error without a resubmit", async ({
    page,
  }) => {
    await openReserve(page);
    await page.getByRole("button", { name: "Request reservation" }).click();

    const name = page.getByLabel("Name", { exact: true });
    await expect(name).toHaveAttribute("aria-invalid", "true");

    await name.fill("Ada Lovelace");
    await expect(name).not.toHaveAttribute("aria-invalid", "true");
    await expect(
      page.locator("[data-error-summary]").getByRole("link", {
        name: "Enter your name.",
      }),
    ).toHaveCount(0);
  });

  test("a valid submit shows the confirmation state", async ({ page }) => {
    await openReserve(page);
    await page.getByLabel("Name", { exact: true }).fill("Ada Lovelace");
    await page
      .getByLabel("Email", { exact: true })
      .fill("ada@example.com");
    await page
      .getByLabel("Model", { exact: true })
      .selectOption({ label: "Aeon" });
    await page
      .getByLabel("Message", { exact: true })
      .fill("Obsidian Noir, please.");
    await page.getByRole("button", { name: "Request reservation" }).click();

    const confirmation = page.locator("[data-reserve-confirmation]");
    await expect(confirmation).toBeVisible();
    await expect(
      page.getByRole("heading", { level: 2, name: "Reservation requested." }),
    ).toBeFocused();
    await expect(confirmation).toContainText("Ada Lovelace");
    await expect(confirmation).toContainText("Aeon");
    await expect(confirmation).toContainText("ada@example.com");
    await expect(confirmation).toContainText("Obsidian Noir, please.");
    await expect(page.locator("[data-reserve-form]")).toHaveCount(0);
  });

  test("start another request restores an empty form", async ({ page }) => {
    await openReserve(page);
    await page.getByLabel("Name", { exact: true }).fill("Ada Lovelace");
    await page
      .getByLabel("Email", { exact: true })
      .fill("ada@example.com");
    await page
      .getByLabel("Model", { exact: true })
      .selectOption({ label: "Lucent" });
    await page.getByRole("button", { name: "Request reservation" }).click();
    await expect(page.locator("[data-reserve-confirmation]")).toBeVisible();

    await page.getByRole("button", { name: "Start another request" }).click();

    const name = page.getByLabel("Name", { exact: true });
    await expect(name).toHaveValue("");
    await expect(name).toBeFocused();
    await expect(
      page.getByLabel("Model", { exact: true }),
    ).toHaveValue("");
  });

  test("reduced motion leaves the Marque and Reserve type in its final state", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });

    for (const path of ["/marque", "/reserve"]) {
      await page.goto(path);
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();

      const transforms = await page
        .locator("[data-mask-inner]")
        .evaluateAll((elements) =>
          elements.map((element) => getComputedStyle(element).transform),
        );
      expect(transforms.length).toBeGreaterThan(0);
      expect(transforms.every((transform) => transform === "none")).toBe(true);
    }
  });

  test("both pages fit a 320px viewport without horizontal overflow", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 320, height: 800 });

    for (const path of ["/marque", "/reserve"]) {
      await page.goto(path);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth,
      );
      expect(overflow, `horizontal overflow on ${path}`).toBeLessThanOrEqual(
        0,
      );
    }
  });

  test("a model param pre-selects the model and an unknown one is ignored", async ({
    page,
  }) => {
    await page.goto("/reserve?model=vesper");
    await expect(page.locator("[data-reserve-ready]")).toBeVisible();
    await expect(page.getByLabel("Model", { exact: true })).toHaveValue(
      "vesper",
    );

    await page.goto("/reserve?model=not-a-model");
    await expect(page.locator("[data-reserve-ready]")).toBeVisible();
    await expect(page.getByLabel("Model", { exact: true })).toHaveValue("");
  });
});
