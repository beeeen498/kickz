import { test, expect, type Page } from "@playwright/test";
import { waitForHeroReady } from "./helpers/model3d";

// Internal links must switch pages without a full reload (#18: lint
// no-html-link-for-pages). A full reload restarts the whole app: animations,
// loaded 3D models and in-memory state are thrown away.

/** Mark the page; a full reload wipes the mark. */
async function markPage(page: Page) {
  await page.evaluate(() => {
    (window as unknown as { __noReload: boolean }).__noReload = true;
  });
}

async function expectNoReload(page: Page) {
  const survived = await page.evaluate(
    () => (window as unknown as { __noReload?: boolean }).__noReload === true,
  );
  expect(survived, "page was not fully reloaded").toBe(true);
}

test("header 'New Drops' goes to the home page section without a reload", async ({
  page,
}) => {
  await page.goto("/store");
  await markPage(page);
  await page
    .locator("header")
    .getByRole("link", { name: "New Drops" })
    .filter({ visible: true })
    .click();
  await expect(page).toHaveURL(/\/#featured$/);
  await expect(page.locator("#featured")).toBeInViewport();
  await expectNoReload(page);
});

test("mobile menu 'New Drops' goes to the home page section without a reload", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/store");
  await markPage(page);
  await page.getByRole("button", { name: "Open menu" }).click();
  // the menu's list (the footer has a "New Drops" link too)
  await page
    .getByRole("list")
    .getByRole("link", { name: "New Drops" })
    .filter({ visible: true })
    .click();
  await expect(page).toHaveURL(/\/#featured$/);
  await expect(page.locator("#featured")).toBeInViewport();
  await expectNoReload(page);
});

test("home 'View All' opens the store without a reload", async ({ page }) => {
  await page.goto("/");
  await waitForHeroReady(page);
  await markPage(page);
  await page.getByRole("link", { name: "View All" }).click();
  await expect(page).toHaveURL(/\/store$/);
  await expectNoReload(page);
});

test("footer 'New Drops' goes to the home page section without a reload", async ({
  page,
}) => {
  await page.goto("/store");
  await markPage(page);
  await page.locator("footer").getByRole("link", { name: "New Drops" }).click();
  await expect(page).toHaveURL(/\/#featured$/);
  await expect(page.locator("#featured")).toBeInViewport();
  await expectNoReload(page);
});

test("mobile menu opens and closes", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/store");
  const closeMenu = page.getByRole("button", { name: "Close menu" });
  await expect(closeMenu).not.toBeInViewport();

  await page.getByRole("button", { name: "Open menu" }).click();
  await expect(closeMenu).toBeInViewport();
  await closeMenu.click();
  await expect(closeMenu).not.toBeInViewport();
});
