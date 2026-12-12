import { expect, test } from "@playwright/test";

test.describe("smoke", () => {
  test("home returns 200 and renders the chrome", async ({ page }) => {
    const response = await page.goto("/");

    expect(response?.status()).toBe(200);
    await expect(
      page.getByRole("heading", { level: 1, name: "Silence, in motion." }),
    ).toBeVisible();

    const nav = page.getByRole("navigation", { name: "Primary" });
    await expect(nav).toBeVisible();
    await expect(nav.getByRole("link", { name: "VEYRA" })).toBeVisible();
    for (const label of ["Models", "Marque", "Reserve"]) {
      await expect(nav.getByRole("link", { name: label })).toBeVisible();
    }
  });

  test("an unknown route returns 404 and renders the not-found page", async ({
    page,
  }) => {
    const response = await page.goto("/this-route-does-not-exist");

    expect(response?.status()).toBe(404);
    await expect(
      page.getByRole("heading", { level: 1, name: "The road ends here." }),
    ).toBeVisible();
    await expect(
      page.getByRole("navigation", { name: "Primary" }),
    ).toBeVisible();
  });
});
