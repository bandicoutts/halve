import { test, expect } from "@playwright/test";

test.describe("smoke", () => {
  test("home loads and shows today's puzzle", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { name: /today.?s\s*puzzle/i })).toBeVisible();
  });

  test("primary nav reaches Practice, Archive, and Stats", async ({ page }) => {
    await page.goto("/");

    await page.getByRole("link", { name: "Practice" }).click();
    await expect(page).toHaveURL(/\/practice$/);

    await page.getByRole("link", { name: "Archive" }).click();
    await expect(page).toHaveURL(/\/archive$/);
    await expect(page.getByRole("heading", { name: /puzzle archive/i })).toBeVisible();

    // Stats moved into the account menu (not the top nav) in the Soft toy redesign.
    await page.getByRole("button", { name: "Your account" }).click();
    await page.getByRole("menuitem", { name: "Stats" }).click();
    await expect(page).toHaveURL(/\/stats$/);
  });
});
