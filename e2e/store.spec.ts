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

  // filters are active, so the panel is open without clicking "Filters"
  await expect(page.getByRole("checkbox", { name: "Nike" })).toBeChecked();
  await expect(page.locator('input[type="range"]')).toHaveValue("150");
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

test("store: filters add no Back steps; Back leaves the store", async ({
  page,
}) => {
  await page.goto("/");
  await page.goto("/store");
  await page.getByRole("button", { name: "Filters" }).click();
  const historyBefore = await page.evaluate(() => history.length);

  await page.getByRole("checkbox", { name: "Nike" }).check();
  await page.getByRole("checkbox", { name: "Puma" }).check();
  // drag the price slider from the right end to the middle, like a person
  const slider = page.locator('input[type="range"]');
  const box = (await slider.boundingBox())!;
  const y = box.y + box.height / 2;
  await page.mouse.move(box.x + box.width - 2, y);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width / 2, y, { steps: 20 });
  await page.mouse.up();
  await expect(page).toHaveURL(/brand=Nike&brand=Puma&max=\d+/);

  expect(
    await page.evaluate(() => history.length),
    "history entries after filtering",
  ).toBe(historyBefore);
  await page.goBack();
  await expect(page).toHaveURL(/\/$/);
});

test("store: page numbers are Back steps", async ({ page }) => {
  await page.goto("/store");
  await pageButton(page, 2).click();
  await expect(page).toHaveURL(/page=2/);
  await page.goBack();
  await expect(page).toHaveURL(/\/store$/);
  await expect(pageButton(page, 1)).toHaveClass(/active/);
});

test("store: the filter panel starts closed when no filter is active", async ({
  page,
}) => {
  await page.goto("/store?page=2");
  await expect(page.getByRole("checkbox", { name: "Nike" })).toHaveCount(0);
});

test("store: the first HTML already shows the store, before JavaScript runs", async ({
  request,
}) => {
  // the grid reads the URL in the browser only; until then the page shows a
  // skeleton (Suspense fallback) instead of an empty area that jumps later
  const html = await (await request.get("/store")).text();
  expect(html).toContain("All Shoes");
});

test("store: 'Clear filters' removes every filter", async ({ page }) => {
  await page.goto("/store?brand=Nike&brand=Puma&max=150&page=1");
  // filters are active, so the panel is open and the button is shown
  const clear = page.getByRole("button", { name: "Clear filters" });
  const historyBefore = await page.evaluate(() => history.length);
  await clear.click();

  await expect(page).toHaveURL(/\/store$/);
  await expect(page.getByRole("checkbox", { name: "Nike" })).not.toBeChecked();
  await expect(page.getByRole("checkbox", { name: "Puma" })).not.toBeChecked();
  await expect(page.locator('input[type="range"]')).toHaveValue(
    String(maxPrice),
  );
  await expect(clear).toHaveCount(0); // nothing left to clear
  expect(await page.evaluate(() => history.length), "no Back step").toBe(
    historyBefore,
  );
});

test("store: no 'Clear filters' button without filters", async ({ page }) => {
  await page.goto("/store");
  await page.getByRole("button", { name: "Filters" }).click();
  await expect(page.getByRole("checkbox", { name: "Nike" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Clear filters" })).toHaveCount(
    0,
  );
});

// #39: Back from a product returns to where the visitor was scrolled
test("store: Back from a product returns to the same scroll position", async ({
  page,
}) => {
  await page.goto("/store");
  // the last shoe on the page, far below the top
  const lastShoe = page.locator('section a[href^="/store/"]').last();
  await lastShoe.scrollIntoViewIfNeeded();
  const shoeUrl = await lastShoe.getAttribute("href");
  const scrolledTo = await page.evaluate(() => window.scrollY);
  expect(scrolledTo, "scrolled down to the last shoe").toBeGreaterThan(300);

  await lastShoe.click();
  await expect(page).toHaveURL(new RegExp(`${shoeUrl}$`));
  await page.goBack();

  await expect(page.locator(`a[href="${shoeUrl}"]`)).toBeInViewport();
  // the browser may round, so allow a little difference
  await expect
    .poll(() => page.evaluate(() => window.scrollY))
    .toBeGreaterThan(scrolledTo - 50);
});
