# 0004 — Hero shoes open only on wide screens

- Date: 2026-12-17 / Status: accepted (the rule dates from 2026-09-03, commit 4da5c154)

## Context

On the home page, clicking one of the 3 hero shoes opens it: the panel fills the width and a 3D viewer with sizes and "Add to cart" appears. Older code also opened shoes on phones, with the panels stacked. Ben switched opening off at 800 px wide or less; the phone code stayed behind and never ran (#41).

## Options

- **Open everywhere:** bring the phone version back and test it; a 3D viewer and size grid in a narrow, stacked hero is cramped and heavy on phones.
- **Open on wide screens only:** on phones and small tablets the hero is a picture of the 3 shoes; the store and product pages work at every size.
- **Wide screens only, plus a hint or link to the product page on phones:** not asked for.

## Decision

Open on wide screens only (Ben's call): a tap does nothing at 800 px wide or less, checked on click and again just before the shoe opens (the window may shrink while the page scrolls to the top). The phone-only opening code and the styles for an open shoe at that size are removed.

## Consequences

- Phone visitors don't see the 3D viewer from the hero; they reach every shoe through the store
- Less code to keep working: one layout for an open shoe
- e2e (`e2e/hero-resize.spec.ts`): on a phone, tapping a hero shoe does nothing; fails if the rule is removed; a shoe clicked on a wide window doesn't open after the window shrinks to phone size
