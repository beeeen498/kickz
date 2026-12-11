import { test, expect } from "@playwright/test";

// Cart drawer: "Clear Cart" asks "Are you sure?" first; closing the drawer
// cancels that question.

test("cart: closing the drawer cancels the 'Are you sure?' question", async ({
  page,
}) => {
  // add a shoe from its product page
  await page.goto("/store/hawaii");
  await page.getByRole("button", { name: "42", exact: true }).click();
  await page.getByRole("button", { name: "Add to Cart" }).click();

  const openCart = page.getByRole("button", { name: "Open cart" });
  const closeCart = page.getByRole("button", { name: "Close cart" });
  await openCart.click();
  await page.getByRole("button", { name: "Clear Cart" }).click();
  await expect(page.getByText("Are you sure?")).toBeVisible();

  await closeCart.click();
  await expect(closeCart).not.toBeInViewport();
  await openCart.click();
  await expect(page.getByRole("button", { name: "Clear Cart" })).toBeVisible();
  await expect(page.getByText("Are you sure?")).toHaveCount(0);
});
