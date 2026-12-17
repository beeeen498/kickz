// Checkout form rules and formatting (#7). Plain functions, no page code, so
// they can be unit-tested (Vitest, #19).
// The checkout is a demo (no real payment): the rules are friendly. Any card
// number of 13–19 digits passes (no card-number checksum); the expiry must be
// a real month, not in the past.

export interface CheckoutFields {
  name: string;
  email: string;
  address: string;
  city: string;
  zip: string;
  country: string;
  number: string;
  expiry: string;
  cvv: string;
}

export type CheckoutField = keyof CheckoutFields;
export type CheckoutErrors = Partial<Record<CheckoutField, string>>;

/** Form order: the cursor goes to the first field with an error. */
export const CHECKOUT_FIELDS: readonly CheckoutField[] = [
  "name",
  "email",
  "address",
  "city",
  "zip",
  "country",
  "number",
  "expiry",
  "cvv",
];

const CARD_FIELDS: readonly CheckoutField[] = ["number", "expiry", "cvv"];

export const CHECKOUT_MESSAGES = {
  required: "Required",
  email: "Enter an email like name@example.com",
  cardNumber: "Card number needs 13–19 digits",
  expiryFormat: "Use MM / YY",
  expiryMonth: "Month must be 01–12",
  expired: "This card has expired",
  cvv: "CVV needs 3–4 digits",
} as const;

export type CardBrand = "visa" | "mastercard" | "amex";

export const CARD_BRAND_NAMES: Record<CardBrand, string> = {
  visa: "Visa",
  mastercard: "Mastercard",
  amex: "American Express",
};

const digitsOnly = (value: string) => value.replace(/\D/g, "");

/** The card brand from its first digits, or null when unknown. */
export function cardBrand(number: string): CardBrand | null {
  const digits = digitsOnly(number);
  if (/^3[47]/.test(digits)) return "amex";
  if (/^4/.test(digits)) return "visa";
  if (/^5[1-5]/.test(digits)) return "mastercard";
  const firstFour = Number(digits.slice(0, 4));
  if (digits.length >= 4 && firstFour >= 2221 && firstFour <= 2720)
    return "mastercard";
  return null;
}

/** Digits only, spaced like the card: 4-6-5 for Amex, groups of 4 otherwise. */
export function formatCardNumber(value: string) {
  const isAmex = cardBrand(value) === "amex";
  const digits = digitsOnly(value).slice(0, isAmex ? 15 : 19);
  const groups = isAmex
    ? [digits.slice(0, 4), digits.slice(4, 10), digits.slice(10)]
    : (digits.match(/.{1,4}/g) ?? []);
  return groups.filter(Boolean).join(" ");
}

/**
 * "MM / YY" while typing. The " / " appears only from the third digit, so
 * deleting back past it works.
 */
export function formatExpiry(value: string) {
  const digits = digitsOnly(value).slice(0, 4);
  return digits.length > 2
    ? `${digits.slice(0, 2)} / ${digits.slice(2)}`
    : digits;
}

/** Digits only, at most 4. */
export const formatCvv = (value: string) => digitsOnly(value).slice(0, 4);

function expiryError(expiry: string, today: Date) {
  const match = /^(\d{2}) \/ (\d{2})$/.exec(expiry);
  if (!match) return CHECKOUT_MESSAGES.expiryFormat;
  const month = Number(match[1]);
  const year = 2000 + Number(match[2]);
  if (month < 1 || month > 12) return CHECKOUT_MESSAGES.expiryMonth;
  // a card is valid until the end of its expiry month
  const thisYear = today.getFullYear();
  const thisMonth = today.getMonth() + 1;
  if (year < thisYear || (year === thisYear && month < thisMonth))
    return CHECKOUT_MESSAGES.expired;
  return undefined;
}

/**
 * Every field's error ({} when the form is fine). Card fields are checked only
 * when paying by card.
 */
export function validateCheckout(
  fields: CheckoutFields,
  payWithCard: boolean,
  today = new Date(),
): CheckoutErrors {
  const errors: CheckoutErrors = {};
  const checked = payWithCard
    ? CHECKOUT_FIELDS
    : CHECKOUT_FIELDS.filter((field) => !CARD_FIELDS.includes(field));

  for (const field of checked)
    if (fields[field].trim() === "") errors[field] = CHECKOUT_MESSAGES.required;

  if (!errors.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fields.email.trim()))
    errors.email = CHECKOUT_MESSAGES.email;

  if (payWithCard) {
    const digits = digitsOnly(fields.number).length;
    if (!errors.number && (digits < 13 || digits > 19))
      errors.number = CHECKOUT_MESSAGES.cardNumber;
    if (!errors.expiry) errors.expiry = expiryError(fields.expiry, today);
    if (!errors.cvv && !/^\d{3,4}$/.test(fields.cvv))
      errors.cvv = CHECKOUT_MESSAGES.cvv;
  }

  // drop fields whose check passed (left as undefined above)
  for (const field of CHECKOUT_FIELDS)
    if (errors[field] === undefined) delete errors[field];
  return errors;
}

/** The first field with an error, in form order. */
export const firstErrorField = (errors: CheckoutErrors) =>
  CHECKOUT_FIELDS.find((field) => errors[field]);
