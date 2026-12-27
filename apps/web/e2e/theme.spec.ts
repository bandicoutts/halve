import { test, expect } from "@playwright/test";

test.describe("theme", () => {
  test("uses the locked Soft toy paper ground (no dark toggle)", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("switch", { name: "Toggle theme" })).toHaveCount(0);
    const bg = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
    expect(bg).toBe("rgb(236, 237, 230)");
  });
});
