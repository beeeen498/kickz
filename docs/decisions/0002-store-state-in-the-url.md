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

History (decided by Ben after testing the preview): **filters change the URL without a Back step** (`router.replace`), so after many filter changes Back still leaves the store in one press; **page numbers are Back steps** (`router.push`), like moving through a list. The first version pushed every filter change (the issue asked for "Back undoes a filter"), which made leaving the store take one Back press per change.

The filter panel opens by itself when a filter is active (reload, shared link), so the visitor sees why fewer shoes are shown; whether it is open is not part of the URL.

## Consequences

- Back, reload and shared links keep the page and filters; Back does not undo a single filter (untick it instead)
- `StoreGrid` must sit inside `<Suspense>` (Next requires it for `useSearchParams` on a static page); the fallback is a skeleton so the first HTML isn't empty
- Changing the URL is an async navigation: `useOptimistic` shows a change at once, or a ticked box would untick for a moment
- The scroll position on Back: kept since #39 (2026-12-17), by removing the store's fake loading state and giving card images their size; the browser restores it only if the page is already as tall as before. If the shoes ever load from a server, placeholders must be exactly as tall as the real cards
