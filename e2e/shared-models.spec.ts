import { test, expect } from "@playwright/test";
import {
  capturePageModel,
  expectSameImage,
  openHeroShoeAndCapture,
  waitForHeroReady,
  waitForModel,
} from "./helpers/model3d";

// Regression tests for #32: useGLTF caches one 3D scene per model file and
// shares it between pages. Viewers must not change that shared scene, or a
// shoe looks different depending on what the visitor opened before.
// Navigation stays client-side (link clicks, Back) so the cache survives,
// like for a real visitor.

// shoes shown both in the home hero and on a product page
const SHOES = [
  { slug: "hawaii", heroName: "HAWAII" },
  { slug: "air-jordan", heroName: "JORDAN" },
  { slug: "dunk-low", heroName: "DUNK LOW" },
];

const visibleLink = (page: import("@playwright/test").Page, name: string) =>
  page.locator("header").getByRole("link", { name, exact: true }).filter({ visible: true });

for (const { slug } of SHOES) {
  test(`product page ${slug}: 3D model looks the same on first and second visit`, async ({
    page,
  }, testInfo) => {
    await page.goto(`/store/${slug}`);
    const firstVisit = await capturePageModel(page);

    // leave and come back without a full page load
    await visibleLink(page, "Shop").click();
    await expect(page).toHaveURL(/\/store$/);
    await page.goBack();
    await expect(page).toHaveURL(new RegExp(`/store/${slug}$`));
    const secondVisit = await capturePageModel(page);

    await expectSameImage(page, testInfo, ["first-visit", firstVisit], ["second-visit", secondVisit]);
  });
}

for (const { slug, heroName } of SHOES) {
  test(`hero ${heroName}: looks the same with or without visiting its product page first`, async ({
    page,
    context,
  }, testInfo) => {
    // fresh visitor: home page only
    await page.goto("/");
    await waitForHeroReady(page);
    const heroOnly = await openHeroShoeAndCapture(page, heroName);

    // another visitor: product page first, then home via the menu
    const other = await context.newPage();
    await other.goto(`/store/${slug}`);
    await waitForModel(other);
    await other.waitForTimeout(1_500);
    await visibleLink(other, "Home").click();
    await expect(other).toHaveURL(/\/$/);
    await waitForHeroReady(other);
    const heroAfterProduct = await openHeroShoeAndCapture(other, heroName);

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

  await visibleLink(page, "Shop").click();
  await expect(page).toHaveURL(/\/store$/);
  await page.goBack();
  await expect(page).toHaveURL(/\/create$/);
  const secondVisit = await capturePageModel(page);

  await expectSameImage(page, testInfo, ["first-visit", firstVisit], ["second-visit", secondVisit]);
});
