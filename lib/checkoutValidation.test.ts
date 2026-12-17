import { describe, expect, it } from "vitest";
import {
  cardBrand,
  firstErrorField,
  formatCardNumber,
  formatCvv,
  formatExpiry,
  validateCheckout,
  type CheckoutFields,
} from "./checkoutValidation";

// a fixed "today" so the expiry checks don't depend on the real date
const today = new Date(2026, 11, 17); // 17 December 2026

const filled: CheckoutFields = {
  name: "Ben Example",
  email: "ben@example.com",
  address: "1 Demo Street",
  city: "Tel Aviv",
  zip: "12345",
  country: "Israel",
  number: "1234 5678 9012 3456",
  expiry: "12 / 27",
  cvv: "123",
};
const errorsFor = (changes: Partial<CheckoutFields>, payWithCard = true) =>
  validateCheckout({ ...filled, ...changes }, payWithCard, today);

describe("formatCardNumber", () => {
  it.each([
    ["4242424242424242", "4242 4242 4242 4242"],
    ["42ab42", "4242"],
    ["12345678901234567890", "1234 5678 9012 3456 789"], // at most 19 digits
    ["378282246310005", "3782 822463 10005"], // Amex: 4-6-5
    ["3782822463100059", "3782 822463 10005"], // Amex: at most 15
    ["", ""],
  ])("%s → %s", (typed, shown) => {
    expect(formatCardNumber(typed)).toBe(shown);
  });
});

describe("formatExpiry", () => {
  it.each([
    ["1", "1"],
    ["12", "12"], // no " / " yet, so deleting back past it works
    ["122", "12 / 2"],
    ["1227", "12 / 27"],
    ["12 / 278", "12 / 27"], // at most 4 digits
    ["12 /", "12"], // deleting back
  ])("%s → %s", (typed, shown) => {
    expect(formatExpiry(typed)).toBe(shown);
  });
});

describe("formatCvv", () => {
  it("keeps up to 4 digits", () => {
    expect(formatCvv("12a345")).toBe("1234");
  });
});

describe("cardBrand", () => {
  it.each([
    ["4242", "visa"],
    ["5100", "mastercard"],
    ["5599", "mastercard"],
    ["2221", "mastercard"],
    ["2720", "mastercard"],
    ["2219", null],
    ["2721", null],
    ["34", "amex"],
    ["37", "amex"],
    ["6011", null],
    ["", null],
  ])("%s → %s", (number, brand) => {
    expect(cardBrand(number)).toBe(brand);
  });
});

describe("validateCheckout", () => {
  it("passes a filled form, with any card number (it's a demo)", () => {
    expect(validateCheckout(filled, true, today)).toEqual({});
  });

  it("marks empty and blank fields as required", () => {
    expect(errorsFor({ name: "  ", cvv: "" })).toEqual({
      name: "Required",
      cvv: "Required",
    });
  });

  it.each(["ben", "ben@", "ben@example", "ben @example.com"])(
    "rejects the email %s",
    (email) => {
      expect(errorsFor({ email }).email).toBeDefined();
    },
  );

  it.each([
    ["4242 4242 4242", true], // 12 digits
    ["4242 4242 4242 4", false], // 13
    ["1234 5678 9012 3456 789", false], // 19
  ])("card number %s → error: %s", (number, hasError) => {
    expect(Boolean(errorsFor({ number }).number)).toBe(hasError);
  });

  it.each([
    ["12 / 26", undefined], // this month: still valid
    ["01 / 27", undefined],
    ["11 / 26", "This card has expired"], // last month
    ["12 / 25", "This card has expired"],
    ["13 / 27", "Month must be 01–12"],
    ["00 / 27", "Month must be 01–12"],
    ["1227", "Use MM / YY"],
  ])("expiry %s → %s", (expiry, error) => {
    expect(errorsFor({ expiry }).expiry).toBe(error);
  });

  it.each([
    ["12", true],
    ["123", false],
    ["1234", false],
  ])("CVV %s → error: %s", (cvv, hasError) => {
    expect(Boolean(errorsFor({ cvv }).cvv)).toBe(hasError);
  });

  it("ignores the card fields when paying another way", () => {
    expect(errorsFor({ number: "", expiry: "", cvv: "" }, false)).toEqual({});
  });
});

describe("firstErrorField", () => {
  it("gives the first wrong field in form order", () => {
    expect(firstErrorField(errorsFor({ cvv: "", email: "x" }))).toBe("email");
    expect(firstErrorField({})).toBeUndefined();
  });
});
