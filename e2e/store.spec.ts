import { test, expect } from "@playwright/test";

// The store shows shoes in pages; changing the page scrolls back to the top.

test("store: going to page 2 scrolls back to the top", async ({ page }) => {
  await page.goto("/store");
  const pageTwo = page.getByRole("button", { name: "2", exact: true });
  await pageTwo.scrollIntoViewIfNeeded();
  expect(
    await page.evaluate(() => window.scrollY),
    "scrolled down to the page buttons",
  ).toBeGreaterThan(0);

  await pageTwo.click();
  await expect(pageTwo).toHaveClass(/active/);
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
});
