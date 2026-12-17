import { test, expect, type Page } from "@playwright/test";

// #7: the checkout form placed an order with empty or nonsense details.
// It's a demo (no real payment), so the rules are friendly: any 13–19 digit
// card number works; the expiry must be a real month, not in the past.

const NEXT_YEAR = String((new Date().getFullYear() + 1) % 100).padStart(2, "0");

async function goToCheckoutWithAShoe(page: Page) {
  await page.goto("/store/hawaii");
  await page.getByRole("button", { name: "42", exact: true }).click();
  await page.getByRole("button", { name: "Add to Cart" }).click();
  await page.goto("/checkout");
}

async function fillShipping(page: Page, email = "ben@example.com") {
  await page.getByLabel("Full name").fill("Ben Example");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Address").fill("1 Demo Street");
  await page.getByLabel("City").fill("Tel Aviv");
  await page.getByLabel("ZIP code").fill("12345");
  await page.getByLabel("Country").fill("Israel");
}

const placeOrder = (page: Page) =>
  page.getByRole("button", { name: "Place Order" }).click();

/** The order was not placed: still on checkout, the shoe still in the order. */
async function expectNoOrder(page: Page) {
  await expect(page).toHaveURL(/\/checkout$/);
  await expect(page.getByText("Order placed!")).toHaveCount(0);
  await expect(
    page.getByRole("main").getByText("HAWAII").first(),
  ).toBeVisible();
}

test("checkout: empty card fields and a wrong email place no order", async ({
  page,
}) => {
  await goToCheckoutWithAShoe(page);
  await fillShipping(page, "not-an-email");
  await placeOrder(page);

  await expectNoOrder(page);
  for (const field of ["Email", "Card number", "Expiry (MM / YY)", "CVV"])
    await expect(page.getByLabel(field)).toHaveAttribute(
      "aria-invalid",
      "true",
    );
  // the cursor goes to the first mistake
  await expect(page.getByLabel("Email")).toBeFocused();
});

test("checkout: a wrong card number, month, past date or CVV places no order", async ({
  page,
}) => {
  await goToCheckoutWithAShoe(page);
  await fillShipping(page);
  const number = page.getByLabel("Card number");
  const expiry = page.getByLabel("Expiry (MM / YY)");
  const cvv = page.getByLabel("CVV");

  for (const [numberValue, expiryValue, cvvValue, wrong] of [
    ["4242 42", `12 / ${NEXT_YEAR}`, "123", number], // too short
    ["4242 4242 4242 4242", `13 / ${NEXT_YEAR}`, "123", expiry], // no month 13
    ["4242 4242 4242 4242", "01 / 20", "123", expiry], // in the past
    ["4242 4242 4242 4242", `12 / ${NEXT_YEAR}`, "1", cvv], // too short
  ] as const) {
    await number.fill(numberValue);
    await expiry.fill(expiryValue);
    await cvv.fill(cvvValue);
    await placeOrder(page);
    await expectNoOrder(page);
    await expect(wrong).toHaveAttribute("aria-invalid", "true");
    await expect(wrong).toBeFocused();
  }
});

test("checkout: a filled form places the order with Enter", async ({
  page,
}) => {
  await goToCheckoutWithAShoe(page);
  await fillShipping(page);
  // any card number works in the demo
  await page.getByLabel("Card number").fill("1234 5678 9012 3456");
  await page.getByLabel("Expiry (MM / YY)").fill(`12 / ${NEXT_YEAR}`);
  await page.getByLabel("CVV").fill("123");
  await page.getByLabel("CVV").press("Enter");

  await expect(page.getByText("Order placed!")).toBeVisible();
  await expect(page).toHaveURL(/\/$/);
});

test("checkout: card number and expiry are formatted while typing; brand shown", async ({
  page,
}) => {
  await goToCheckoutWithAShoe(page);
  await fillShipping(page);
  const number = page.getByLabel("Card number");
  await number.pressSequentially("4242424242424242");
  await expect(number).toHaveValue("4242 4242 4242 4242");
  await expect(page.getByRole("img", { name: "Visa" })).toBeVisible();

  await number.fill("");
  await number.pressSequentially("378282246310005");
  await expect(number).toHaveValue("3782 822463 10005"); // Amex: 4-6-5
  await expect(
    page.getByRole("img", { name: "American Express" }),
  ).toBeVisible();

  const expiry = page.getByLabel("Expiry (MM / YY)");
  await expiry.pressSequentially(`12${NEXT_YEAR}`);
  await expect(expiry).toHaveValue(`12 / ${NEXT_YEAR}`);
});

test("checkout: Enter with a shipping field missing shows its error", async ({
  page,
}) => {
  await goToCheckoutWithAShoe(page);
  await fillShipping(page);
  await page.getByLabel("Full name").fill("");
  await page.getByLabel("Email").press("Enter");

  await expectNoOrder(page);
  const name = page.getByLabel("Full name");
  await expect(name).toHaveAttribute("aria-invalid", "true");
  await expect(name).toBeFocused();
});

test("checkout: paying with PayPal ignores the card fields", async ({
  page,
}) => {
  await goToCheckoutWithAShoe(page);
  await fillShipping(page);
  const card = page.getByRole("button", { name: "Card", exact: true });
  const payPal = page.getByRole("button", { name: "PayPal" });
  // screen readers hear which method is chosen
  await expect(card).toHaveAttribute("aria-pressed", "true");
  await payPal.click();
  await expect(payPal).toHaveAttribute("aria-pressed", "true");
  await expect(card).toHaveAttribute("aria-pressed", "false");

  await placeOrder(page);
  await expect(page.getByText("Order placed!")).toBeVisible();
});

for (const [size, viewport] of [
  ["desktop", { width: 1400, height: 900 }],
  ["phone", { width: 390, height: 844 }],
] as const) {
  test(`checkout: every field and button has a name, and an order works (${size})`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await goToCheckoutWithAShoe(page);
    const form = page.locator("form");
    const controls = form.locator("input, button");
    expect(await controls.count()).toBeGreaterThan(10);
    for (const control of await controls.all())
      await expect(control).toHaveAccessibleName(/\S/);

    await fillShipping(page);
    await page.getByLabel("Card number").fill("1234 5678 9012 3456");
    await page.getByLabel("Expiry (MM / YY)").fill(`12 / ${NEXT_YEAR}`);
    await page.getByLabel("CVV").fill("123");
    await placeOrder(page);
    await expect(page.getByText("Order placed!")).toBeVisible();
  });
}
