import { test, expect, type Page } from "@playwright/test";
import { HERO_SHOES, waitForHeroReady, waitForModel } from "./helpers/model3d";

// #37: the hero closed an open shoe on every window resize, even when only
// the height changed (a browser panel at the bottom, a tablet's toolbar
// hiding while scrolling). The layout depends on the width only.
// Tablet held sideways: hero shoes open only above 800 px wide (#41).

const TABLET = { width: 1024, height: 768 };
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
  // give a close animation time to run, if one started
  await page.waitForTimeout(1_000);
  await expect(canvas).toBeVisible();
});

test("hero: an open shoe closes when the width changes", async ({ page }) => {
  const canvas = await openFirstHeroShoe(page);

  // a wider window changes the layout, so the hero resets
  await page.setViewportSize({ width: 1280, height: TABLET.height });
  await expect(canvas).toHaveCount(0);
});
