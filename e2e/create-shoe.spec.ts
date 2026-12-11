import { test, expect } from "@playwright/test";
import { waitForModelSettled } from "./helpers/model3d";

// The Create page adds a custom shoe to the cart with a screenshot of the
// 3D design as its picture (ShoeCustomizer captureScreenshot).

test("create page: a custom shoe goes into the cart with a picture of the design", async ({
  page,
}) => {
  await page.goto("/create");
  await waitForModelSettled(page);

  await page.getByRole("button", { name: "42", exact: true }).click();
  await page.getByRole("button", { name: "Add to Cart" }).click();
  await expect(page.getByText("added to cart!")).toBeVisible();

  // the custom shoe's picture in the cart drawer is the screenshot
  await page.getByRole("button", { name: "Open cart" }).click();
  const picture = page.getByRole("img", { name: "CUSTOM SHOE" });
  await expect(picture).toBeVisible();
  const image = await picture.getAttribute("src");
  expect(image, "custom shoe picture").toMatch(/^data:image\/png;base64,/);
  // a real picture, not an empty canvas: a blank 300x300 PNG is ~1-2 KB
  expect(image!.length, "picture size (characters)").toBeGreaterThan(10_000);
});
