import { test, expect } from "@playwright/test";
import { solveIfNeeded } from "./helpers";

// Regression coverage for WEB-BOARD-REVIEW-1 — /play and /play/[date] used to
// always mount a fresh, empty board, even when the signed-in user had already
// solved that puzzle (reported as: Home's "Review your solve" looked
// unsolved, and Archive's already-solved today cell did too).
test.describe("solve review mode", () => {
  test("Home's Review your solve reopens the puzzle already solved, not empty", async ({ page }) => {
    await page.goto("/play");
    await solveIfNeeded(page);
    await expect(page.getByRole("dialog", { name: "Puzzle complete" })).toBeVisible();

    await page.goto("/");
    const reviewLink = page.getByRole("link", { name: "Review your solve" });
    await expect(reviewLink).toBeVisible();
    await reviewLink.click();

    // The regression: this must show the review state immediately, not a
    // fresh playable board that only "looks" unsolved.
    await expect(page.getByRole("dialog", { name: "Puzzle complete" })).toBeVisible();
  });

  test("Archive's solved today cell opens the puzzle already solved, not empty", async ({ page }) => {
    await page.goto("/play");
    await solveIfNeeded(page);

    await page.goto("/archive");
    // Once today is solved, the side-card action should invite a review
    // instead of inviting a fresh play ("Jump to today").
    await expect(page.getByRole("link", { name: "Review today’s solve" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Jump to today" })).toHaveCount(0);
    // DayLink's aria-label is "Play today, {difficulty}, solved" for the
    // current day once it's solved — no href/date to read, it's a button.
    await page.getByRole("link", { name: /^Play today,.*solved$/ }).click();

    await expect(page).toHaveURL(/\/play\/\d{4}-\d{2}-\d{2}$/);
    const winDialog = page.getByRole("dialog", { name: "Puzzle complete" });
    await expect(winDialog).toBeVisible();
    await expect(winDialog.getByText(/^Solved.*Archive$/)).toBeVisible();
  });
});
