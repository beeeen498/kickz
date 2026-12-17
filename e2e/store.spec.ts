import { test, expect, type Locator, type Page } from "@playwright/test";
import { shoes } from "@/data/shoes";
import { storeLimits } from "@/lib/storeQuery";
import { waitForModelSettled } from "./helpers/model3d";
import { CARD_IMAGE_SIZE } from "@/components/shared/ShoeCard/ShoeCard";

// the shop's highest price: the price slider's default
const { maxPrice } = storeLimits(shoes);

// every shoe card is a link marked with data-shoe-card (ShoeCard.tsx)
const SHOE_CARD = "[data-shoe-card]";

/** The full URL a card's link leads to, for an exact URL check. */
const cardUrl = async (page: Page, card: Locator) => {
  const href = await card.getAttribute("href");
  expect(href, "shoe card link").not.toBeNull();
  return { href: href!, url: new URL(href!, page.url()).href };
};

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
  const firstShoe = page.locator(SHOE_CARD).first();
  const { href, url } = await cardUrl(page, firstShoe);
  await firstShoe.click();
  await expect(page).toHaveURL(url);
  await page.goBack();

  await expect(pageButton(page, 2)).toHaveClass(/active/);
  await expect(page.locator(`${SHOE_CARD}[href="${href}"]`)).toBeVisible();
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
  // wait for the slider's final value in the URL: the URL updates a moment
  // after each change, and any "max=" is already there after the first step
  // of the drag (#44: Back pressed before the last update made this flaky)
  const finalMax = await slider.inputValue();
  expect(Number(finalMax)).toBeLessThan(maxPrice);
  await expect(page).toHaveURL(
    new RegExp(`brand=Nike&brand=Puma&max=${finalMax}$`),
  );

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

// #39: Back from a product returns to where the visitor was scrolled.
// The browser restores the position by itself, if the page is as tall as
// before when it does. Page 1 (12 shoes): page 2 has at most 5, too few to
// show the bug (the old 6 placeholder cards were taller than them); the page
// number itself is checked by "returns to the same store page" above.
// Checked at desktop, big-window and phone size, and on a slow phone, where the site's
// scroll-to-top calls could race the restore.
const PHONE = { width: 390, height: 844 };

async function expectScrollKeptOnBack(page: Page) {
  await page.goto("/store");
  const lastShoe = page.locator(SHOE_CARD).last();
  // scroll down until the last row is at the top of the window, as far as
  // the page goes (like a visitor reaching the end of the list)
  await lastShoe.evaluate((card) => card.scrollIntoView({ block: "start" }));
  const { href, url } = await cardUrl(page, lastShoe);
  const scrolledTo = await page.evaluate(() => window.scrollY);
  expect(scrolledTo, "scrolled down to the last shoe").toBeGreaterThan(300);

  await lastShoe.click();
  await expect(page).toHaveURL(url);
  // look at the product for a moment, like a visitor: going Back at once hid
  // the bug (the store's images were still drawn; after ~1.5 s away the
  // browser draws them again, after it has restored the scroll position)
  await waitForModelSettled(page);
  await page.goBack();

  await expect(page).toHaveURL(/\/store$/);
  await expect(page.locator(`${SHOE_CARD}[href="${href}"]`)).toBeInViewport();
  // the browser may round, so allow a little difference either way
  await expect
    .poll(() => page.evaluate(() => window.scrollY), {
      message: `scroll position after Back (was ${scrolledTo})`,
    })
    .toBeGreaterThan(scrolledTo - 50);
  expect(await page.evaluate(() => window.scrollY)).toBeLessThan(
    scrolledTo + 50,
  );
}

test("store: Back from a product returns to the same scroll position", async ({
  page,
}) => {
  await expectScrollKeptOnBack(page);
});

test("store: Back keeps the scroll position in a big window", async ({
  page,
}) => {
  // bigger cards: before the images had reserved space, the page was 900 px
  // shorter until they were drawn, and Back landed at 580 px instead of 1435
  await page.setViewportSize({ width: 1920, height: 1080 });
  await expectScrollKeptOnBack(page);
});

test("store: Back keeps the scroll position at phone size", async ({
  page,
}) => {
  await page.setViewportSize(PHONE);
  await expectScrollKeptOnBack(page);
});

test("store: Back keeps the scroll position on a slow phone", async ({
  page,
}) => {
  // Chromium only: run the page 4x slower, like a cheaper phone
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
  await page.setViewportSize(PHONE);
  await expectScrollKeptOnBack(page);
});

// ShoeCard gives every image its size up front (#39); a picture of another
// size would be squeezed, so check them all
test("store: every shoe card image has the size ShoeCard expects", async ({
  page,
}) => {
  await page.goto("/store");
  const sizes = await page.evaluate(
    (srcs) =>
      Promise.all(
        srcs.map(async (src) => {
          const img = new Image();
          img.src = src;
          await img.decode();
          return `${src} ${img.naturalWidth}x${img.naturalHeight}`;
        }),
      ),
    [...new Set(shoes.map((shoe) => shoe.img))],
  );
  for (const size of sizes)
    expect(size).toMatch(new RegExp(` ${CARD_IMAGE_SIZE}x${CARD_IMAGE_SIZE}$`));
});
