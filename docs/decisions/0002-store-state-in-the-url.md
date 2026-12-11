# 0002 — Keep the store's page and filters in the URL

- Date: 2026-12-11 / Status: accepted

## Context

The store's page number and filters (brand, max price) lived only in React state. Going Back from a product, reloading or sharing a link brought the visitor back to page 1 with no filters (reported by Ben, #27). Back also could not undo a filter.

## Options

- **React state (as before):** simple, but lost on every new visit to `/store`, including Back.
- **localStorage / a store (zustand):** survives Back and reload, but not a shared link, and Back still can't undo a filter; it would also remember filters the visitor didn't expect on a later visit.
- **URL query (`/store?brand=Nike&max=150&page=2`):** the browser already keeps the URL for Back, reload and sharing; Next's `useSearchParams` and `router.push`/`replace` read and change it.

## Decision

Use the URL. `lib/storeQuery.ts` reads it (every value checked against the shop's data; unknown or out-of-range values fall back to the defaults) and writes it (defaults left out, brands sorted, so one set of filters is one URL).

History: a brand click or a page change is one Back step (`router.push`). The price slider pushes on the first change of a drag or key press and replaces after that, so one drag is one Back step, not one per pixel.

## Consequences

- Back, reload and shared links keep the page and filters
- `StoreGrid` must sit inside `<Suspense>` (Next requires it for `useSearchParams` on a static page); the fallback is a skeleton so the first HTML isn't empty
- Changing the URL is an async navigation: `useOptimistic` shows a change at once, or a ticked box would untick for a moment
- The scroll position on Back is not kept yet → #39
