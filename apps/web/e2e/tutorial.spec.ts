import { test, expect } from "@playwright/test";

test.describe("tutorial", () => {
  test("walking all four beats reaches the interactive row and Play today's puzzle", async ({ page }) => {
    await page.goto("/tutorial");
    await expect(page.getByRole("heading", { name: "Two symbols." })).toBeVisible();

    await page.getByRole("button", { name: "Next", exact: true }).click();
    await expect(page.getByRole("heading", { name: "Read the signs." })).toBeVisible();

    await page.getByRole("button", { name: "Next", exact: true }).click();
    await expect(page.getByRole("heading", { name: "Balance each line." })).toBeVisible();

    await page.getByRole("button", { name: "Next", exact: true }).click();
    await expect(page.getByRole("heading", { name: "Your turn." })).toBeVisible();

    // Fill a valid row: X O X O X O (three crosses, three rings, no three alike).
    const row = page.getByRole("group", { name: "Practice row, six cells" });
    for (const [i, clicks] of [[0, 1], [1, 2], [2, 1], [3, 2], [4, 1], [5, 2]] as const) {
      for (let n = 0; n < clicks; n++) {
        await row.getByRole("button", { name: new RegExp(`^Cell ${i + 1}:`) }).click();
      }
    }
    await page.getByRole("button", { name: "Check my line" }).click();
    await expect(page.getByText(/valid line/)).toBeVisible();

    await page.getByRole("link", { name: /Play today/ }).click();
    await expect(page).toHaveURL(/\/play$/);
  });

  test("Skip tutorial returns home immediately", async ({ page }) => {
    await page.goto("/tutorial");
    await page.getByRole("link", { name: "Skip tutorial" }).click();
    await expect(page).toHaveURL("/");
  });
});
