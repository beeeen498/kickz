import { test, expect, type Page } from "@playwright/test";
import { shoes } from "@/data/shoes";
import { storeLimits } from "@/lib/storeQuery";

// the shop's highest price: the price slider's default
const { maxPrice } = storeLimits(shoes);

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

// #27: the store's page and filters live in the URL, so Back, reload and
// shared links keep them

const pageButton = (page: Page, n: number) =>
  page.getByRole("button", { name: String(n), exact: true });

test("store: Back from a product returns to the same store page", async ({
  page,
}) => {
  await page.goto("/store");
  await pageButton(page, 2).click();
  await expect(pageButton(page, 2)).toHaveClass(/active/);

  // open the first shoe on page 2, then come back
  const firstShoe = page
    .locator('main a[href^="/store/"], section a[href^="/store/"]')
    .first();
  const shoeUrl = await firstShoe.getAttribute("href");
  await firstShoe.click();
  await expect(page).toHaveURL(new RegExp(`${shoeUrl}$`));
  await page.goBack();

  await expect(pageButton(page, 2)).toHaveClass(/active/);
  await expect(page.locator(`a[href="${shoeUrl}"]`)).toBeVisible();
});

test("store: reload keeps the page and the filters", async ({ page }) => {
  await page.goto("/store");
  await pageButton(page, 2).click();
  await expect(pageButton(page, 2)).toHaveClass(/active/);
  // the button updates at once; wait until the URL has caught up too
  await expect(page).toHaveURL(/page=2/);
  await page.reload();
  await expect(pageButton(page, 2)).toHaveClass(/active/);

  await page.getByRole("button", { name: "Filters" }).click();
  await page.getByRole("checkbox", { name: "Nike" }).check();
  await page.locator('input[type="range"]').fill("150");
  await expect(page).toHaveURL(/brand=Nike&max=150/);
  await page.reload();

  await page.getByRole("button", { name: "Filters" }).click();
  await expect(page.getByRole("checkbox", { name: "Nike" })).toBeChecked();
  await expect(page.locator('input[type="range"]')).toHaveValue("150");
});

test("store: Back undoes a brand filter", async ({ page }) => {
  await page.goto("/store");
  await page.getByRole("button", { name: "Filters" }).click();
  await page.getByRole("checkbox", { name: "Nike" }).check();
  await expect(page).toHaveURL(/brand=Nike/);
  await page.goBack();
  await expect(page.getByRole("checkbox", { name: "Nike" })).not.toBeChecked();
});

test("store: invalid values in the URL fall back to safe defaults", async ({
  page,
}) => {
  await page.goto("/store?page=999&brand=Fake&max=abc");
  await page.getByRole("button", { name: "Filters" }).click();
  // no filter applied, all shoes on page 1, slider at the highest price
  await expect(pageButton(page, 1)).toHaveClass(/active/);
  await expect(page.locator('input[type="range"]')).toHaveValue(
    String(maxPrice),
  );
  await expect(page.locator('a[href^="/store/"]').first()).toBeVisible();
});

test("store: one slider drag is one Back step", async ({ page }) => {
  await page.goto("/store?page=2");
  await page.getByRole("button", { name: "Filters" }).click();
  const slider = page.locator('input[type="range"]');
  const historyBefore = await page.evaluate(() => history.length);

  // drag from the right end (highest price) to the middle, like a person
  const box = (await slider.boundingBox())!;
  const y = box.y + box.height / 2;
  await page.mouse.move(box.x + box.width - 2, y);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width / 2, y, { steps: 20 });
  await page.mouse.up();

  await expect(slider).not.toHaveValue(String(maxPrice));
  await expect(page).toHaveURL(/max=\d+/);
  expect(
    await page.evaluate(() => history.length),
    "history entries after one drag",
  ).toBe(historyBefore + 1);

  // Back undoes the whole drag and returns to page 2
  await page.goBack();
  await expect(page).toHaveURL(/\/store\?page=2$/);
  await expect(slider).toHaveValue(String(maxPrice));
  await expect(pageButton(page, 2)).toHaveClass(/active/);
});

test("store: the first HTML already shows the store, before JavaScript runs", async ({
  request,
}) => {
  // the grid reads the URL in the browser only; until then the page shows a
  // skeleton (Suspense fallback) instead of an empty area that jumps later
  const html = await (await request.get("/store")).text();
  expect(html).toContain("All Shoes");
});
