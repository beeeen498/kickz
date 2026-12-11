import { test, expect, type Page } from "@playwright/test";
import {
  HERO_SHOES,
  canvasCoverage,
  capturePageModel,
  expectSameImage,
  openHeroShoeAndCapture,
  recordCanvasCoverage,
  waitForHeroReady,
  waitForModel,
  waitForModelSettled,
} from "./helpers/model3d";

// Regression tests for #32: useGLTF caches one 3D scene per model file and
// shares it between pages. Viewers must not change that shared scene, or a
// shoe looks different depending on what the visitor opened before.
// Navigation stays client-side (link clicks, Back) so the cache survives,
// like for a real visitor.

// a frame may show the model at most this much bigger than once settled
const MAX_COVERAGE_GROWTH = 1.3;
// frames with the model to record before comparing
const FRAMES_WITH_MODEL = 10;

const headerLink = (page: Page, name: string) =>
  page
    .locator("header")
    .getByRole("link", { name, exact: true })
    .filter({ visible: true });

/** No recorded frame showed the model much bigger than once it settled. */
async function expectNoCloseUpFlash(page: Page) {
  // software WebGL draws only a few frames per second at first: wait for frames
  await page.waitForFunction(
    (count) =>
      (window as unknown as { __coverage: number[] }).__coverage.filter(
        (s) => s > 0,
      ).length >= count,
    FRAMES_WITH_MODEL,
  );

  const coverage = (await canvasCoverage(page)).filter((share) => share > 0); // frames with the model
  const settled = coverage[coverage.length - 1];
  const biggest = Math.max(...coverage);
  expect(
    biggest,
    `model covered up to ${(biggest * 100).toFixed(0)}% of the canvas, ${(settled * 100).toFixed(0)}% once settled`,
  ).toBeLessThan(settled * MAX_COVERAGE_GROWTH);
}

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

    await expectSameImage(
      page,
      testInfo,
      ["first-visit", firstVisit],
      ["second-visit", secondVisit],
    );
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

  await expectSameImage(
    page,
    testInfo,
    ["first-visit", firstVisit],
    ["second-visit", secondVisit],
  );
});

// While a product page's model appears, the camera is fitted on the 2nd frame:
// the 1st frame must not show the model from the starting camera (a huge close-up).
for (const { id } of HERO_SHOES) {
  test(`product page ${id}: no close-up flash while the 3D model appears`, async ({
    page,
  }) => {
    await recordCanvasCoverage(page);
    await page.goto(`/store/${id}`);
    await waitForModel(page);
    await expectNoCloseUpFlash(page);
  });
}

for (const { name } of HERO_SHOES) {
  test(`hero ${name}: no close-up flash while the 3D model appears`, async ({
    page,
  }) => {
    await recordCanvasCoverage(page);
    await page.goto("/");
    await waitForHeroReady(page);
    await page.locator("#hero").getByRole("img", { name, exact: true }).click();
    await waitForModel(page);
    await expectNoCloseUpFlash(page);
  });
}
