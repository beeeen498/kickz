import { test, expect, type Page } from "@playwright/test";
import { HERO_SHOES, waitForHeroReady, waitForModel } from "./helpers/model3d";

// #37: the hero closed an open shoe on every window resize, even when only
// the height changed (a browser panel at the bottom, a tablet's toolbar
// hiding while scrolling). The layout depends on the width only.
// Tablet held sideways: hero shoes open only above 800 px wide (#41).

const TABLET = { width: 1024, height: 768 };
const PHONE = { width: 390, height: 844 };
// how much taller the window gets when a tablet browser's toolbar hides
const TOOLBAR_PX = 100;

async function openFirstHeroShoe(page: Page) {
  await page.setViewportSize(TABLET);
  await page.goto("/");
  await waitForHeroReady(page);
  const { name } = HERO_SHOES[0];
  await page.locator("#hero").getByRole("img", { name, exact: true }).click();
  return waitForModel(page);
}

test("hero: an open shoe stays open when only the height changes", async ({
  page,
}) => {
  const canvas = await openFirstHeroShoe(page);

  // toolbar hides (taller), then shows again (shorter)
  await page.setViewportSize({
    width: TABLET.width,
    height: TABLET.height + TOOLBAR_PX,
  });
  await page.setViewportSize(TABLET);
  // the reset is instant (no animation); give React a moment to re-render
  await page.waitForTimeout(1_000);
  await expect(canvas).toBeVisible();
});

test("hero: an open shoe closes when the width changes", async ({ page }) => {
  const canvas = await openFirstHeroShoe(page);

  // a wider window changes the layout, so the hero resets
  await page.setViewportSize({ width: 1280, height: TABLET.height });
  await expect(canvas).toHaveCount(0);

  // a clean reset: every shoe panel is back to an equal share of the width
  const panels = page.locator("#hero [data-shoe-title]").locator("..");
  await expect(panels).toHaveCount(HERO_SHOES.length);
  const share = 1280 / HERO_SHOES.length;
  for (const box of await panels.evaluateAll((els) =>
    els.map((el) => el.getBoundingClientRect().width),
  ))
    expect(box).toBeCloseTo(share, 0);
  // and the page can scroll (opening locks scrolling until it ends)
  expect(await page.evaluate(() => document.body.style.overflow)).toBe("");
});

// the open shoe's title glides to 50 px below the top of the 3D viewer as the
// visitor scrolls (app/page.tsx); a height change must not move that spot
async function titleOffsetFromViewer(page: Page) {
  // the title animation ends when the page has scrolled one window height
  await page.evaluate(() => window.scrollTo(0, window.innerHeight));
  await page.waitForTimeout(2_000); // scrub: the title follows with a delay
  return page.evaluate(() => {
    const title = document.querySelector('[data-shoe-title="0"]')!;
    const viewer = document.querySelector('[class*="shoeViewer"]')!;
    const t = title.getBoundingClientRect();
    return t.top + t.height / 2 - viewer.getBoundingClientRect().top;
  });
}

for (const heightChange of [0, TOOLBAR_PX]) {
  test(`hero: the open shoe's title lands in place (height change ${heightChange} px)`, async ({
    page,
  }) => {
    await openFirstHeroShoe(page);
    await page.waitForTimeout(1_000); // the title animation starts after 600 ms
    await page.setViewportSize({
      width: TABLET.width,
      height: TABLET.height + heightChange,
    });
    expect(await titleOffsetFromViewer(page)).toBeCloseTo(50, -1);
  });
}

test("hero: the open shoe's title lands in place after a height change mid-scroll", async ({
  page,
}) => {
  await openFirstHeroShoe(page);
  await page.waitForTimeout(1_000); // the title animation starts after 600 ms
  // halfway through the title animation, the toolbar hides
  await page.evaluate(() => window.scrollTo(0, window.innerHeight / 2));
  await page.waitForTimeout(1_000);
  await page.setViewportSize({
    width: TABLET.width,
    height: TABLET.height + TOOLBAR_PX,
  });
  expect(await titleOffsetFromViewer(page)).toBeCloseTo(50, -1);
});

// ADR 0004: on phones a tap on a hero shoe does nothing
test("hero: on a phone, tapping a hero shoe does nothing (on purpose)", async ({
  page,
}) => {
  await page.setViewportSize(PHONE);
  await page.goto("/");
  await waitForHeroReady(page);
  await page
    .locator("#hero")
    .getByRole("img", { name: HERO_SHOES[0].name, exact: true })
    .click();
  // the open animation would start at once; give it time to show
  await page.waitForTimeout(1_500);
  await expect(page.locator("canvas")).toHaveCount(0);
  await expect(page.locator("#hero")).toHaveCSS("height", `${PHONE.height}px`);
});

test("hero: a shoe clicked on a wide window doesn't open if it shrinks to phone size while scrolling up", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/");
  await waitForHeroReady(page);
  // scrolled down a little, so the click first scrolls the page to the top
  await page.mouse.wheel(0, 300);
  await expect
    .poll(() => page.evaluate(() => window.scrollY))
    .toBeGreaterThan(0);
  await page
    .locator("#hero")
    .getByRole("img", { name: HERO_SHOES[0].name, exact: true })
    .click();
  await page.setViewportSize(PHONE);
  // the resize can stop the scroll on its way up; the shoe then waits and
  // would open the moment the visitor reaches the top, now at phone size
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(1_500);
  await expect(page.locator("canvas")).toHaveCount(0);
  await expect(page.locator("#hero")).toHaveCSS("height", `${PHONE.height}px`);
});
