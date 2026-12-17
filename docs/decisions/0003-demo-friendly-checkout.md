# 0003 — A demo-friendly checkout

- Date: 2026-12-17 / Status: accepted

## Context

The checkout placed an order with empty or nonsense details (#7). The shop is a portfolio demo: no payment is ever processed, and visitors try the checkout with made-up details. The first plan used the rules of a real shop (card-number checksum, strict per-brand lengths).

## Options

- **Real-shop rules:** the card-number checksum (Luhn) and exact lengths per brand. Looks thorough, but a visitor who types `1234 5678 9012 3456` gets an error and can't finish the demo.
- **No rules:** anything goes, as before; the form looks unfinished, and Enter, labels and error messages are still missing.
- **Friendly rules:** check what a person can see is wrong (empty fields, an email without `@`, too few digits, month 13, a past date), not whether the card exists.

## Decision

Friendly rules (Ben's call): any card number of 13–19 digits passes, with a hint "Demo: any card number works"; the expiry must be a real month, not in the past; the CVV has 3–4 digits. Rules and formatting live in `lib/checkoutValidation.ts`. The whole form shows at once, so Enter works from any field and every missing field gets its message.

## Consequences

- A visitor finishes the demo with made-up details, and still sees how a real form helps (labels, formatting, brand icon, messages)
- Not usable for real payments as is: a real shop would add the checksum and a payment provider's own fields
- Unit tests for the rules come with Vitest (#19)
