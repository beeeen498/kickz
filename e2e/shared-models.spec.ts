import { test, expect, type Page } from "@playwright/test";
import {
  HERO_SHOES,
  capturePageModel,
  expectSameImage,
  openHeroShoeAndCapture,
  waitForHeroReady,
  waitForModelSettled,
} from "./helpers/model3d";

// Regression tests for #32: useGLTF caches one 3D scene per model file and
// shares it between pages. Viewers must not change that shared scene, or a
// shoe looks different depending on what the visitor opened before.
// Navigation stays client-side (link clicks, Back) so the cache survives,
// like for a real visitor.

const headerLink = (page: Page, name: string) =>
  page.locator("header").getByRole("link", { name, exact: true }).filter({ visible: true });

/** Go to the shop and back with the browser's Back button: no full page load. */
async function leaveAndComeBack(page: Page, path: string) {
  await headerLink(page, "Shop").click();
  await expect(page).toHaveURL(/\/store$/);
  await page.goBack();
  await expect(page).toHaveURL(new RegExp(`${path}$`));
}

for (const { id } of HERO_SHOES) {
  test(`product page ${id}: 3D model looks the same on first and second visit`, async ({
    page,
  }, testInfo) => {
    await page.goto(`/store/${id}`);
    const firstVisit = await capturePageModel(page);
    await leaveAndComeBack(page, `/store/${id}`);
    const secondVisit = await capturePageModel(page);

    await expectSameImage(page, testInfo, ["first-visit", firstVisit], ["second-visit", secondVisit]);
  });
}

for (const { id, name } of HERO_SHOES) {
  test(`hero ${name}: looks the same with or without visiting its product page first`, async ({
    page,
    context,
  }, testInfo) => {
    // fresh visitor: home page only
    await page.goto("/");
    await waitForHeroReady(page);
    const heroOnly = await openHeroShoeAndCapture(page, name);

    // another visitor: product page first, then home via the menu
    const other = await context.newPage();
    await other.goto(`/store/${id}`);
    await waitForModelSettled(other);
    await headerLink(other, "Home").click();
    await expect(other).toHaveURL(/\/$/);
    await waitForHeroReady(other);
    const heroAfterProduct = await openHeroShoeAndCapture(other, name);

    await expectSameImage(
      page,
      testInfo,
      ["hero-only", heroOnly],
      ["hero-after-product-page", heroAfterProduct],
    );
  });
}

// The Create page recolors its model, so it works on a copy too. It showed no
// visible bug before (colors are reloaded on every visit): this guards the copy.
test("create page: 3D model looks the same on first and second visit", async ({
  page,
}, testInfo) => {
  await page.goto("/create");
  const firstVisit = await capturePageModel(page);
  await leaveAndComeBack(page, "/create");
  const secondVisit = await capturePageModel(page);

  await expectSameImage(page, testInfo, ["first-visit", firstVisit], ["second-visit", secondVisit]);
});
