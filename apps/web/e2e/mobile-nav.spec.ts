import { test, expect } from "@playwright/test";

// Account controls live in the top-nav avatar on every width (no hamburger
// sheet in the Soft toy masthead).
test.describe("mobile nav", () => {
  test.use({ viewport: { width: 375, height: 812 } });

  test("account menu opens from the avatar and reaches Stats, Set password, Sign out", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Your account" }).click();

    await expect(page.getByRole("menuitem", { name: "Stats" })).toBeVisible();
    await expect(page.getByRole("menuitem", { name: "Set password" })).toBeVisible();
    await expect(page.getByRole("menuitem", { name: "Sign out" })).toBeVisible();

    await page.getByRole("menuitem", { name: "Stats" }).click();
    await expect(page).toHaveURL(/\/stats$/);
  });
});
