# Devlog

What was done, session by session. Newest at the top.

## 2026-12-17 — Remove the hero's unused phone code (#41)

- Built:
  - `components/home/Hero/Hero.tsx`: removed `isMobile` and its phone-only branches (expand to full height, collapse, reset) and 2 reset lines for styles only they set (~40 lines), because a tap does nothing at 800 px or less (Ben's decision, commit 4da5c154). The rule is now checked again right before a shoe opens: before, a window shrunk to phone width while the page scrolled up still opened it
  - Removed the styles for an open shoe at 800 px or less (`Hero.module.scss`, `Shoe.module.scss`); the phone CSS that stacks the panels stays: it's how the hero looks on phones
  - ADR 0004: hero shoes open only on wide screens
  - e2e (`e2e/hero-resize.spec.ts`): on a phone, tapping a hero shoe does nothing (fails if the 800 px rule is removed); a shoe clicked on a wide window doesn't open after the window shrinks to phone size on the way up (fails without the re-check); 56 e2e tests
- Learned:
  - Check the history before calling something a bug: `git log -S "<code>"` found the commit and date that switched phones off on purpose
- Next: #21 (CI: lint, typecheck, unit and e2e tests on every PR)

## 2026-12-17 — Unit tests with Vitest (#19)

- Built:
  - Vitest 5.1.2, `npm test` (`vitest run`), `vitest.config.mts` (`@/` alias; only `*.test.ts`, so `e2e/*.spec.ts` stay with Playwright)
  - `@types/node` 20 → 22, matching Node 22 (Vitest 5 needs it; the install failed with ERESOLVE before)
  - 82 unit tests in ~0.3 s: `lib/storeQuery.test.ts` (URL parsing and fallbacks, sorted query string, filtering, paging), `lib/checkoutValidation.test.ts` (formatting, card brands and range edges, expiry with a fixed "today"), `store/useCartStore.test.ts` (add, merge, quantity, negative and missing lines, remove, clear, drawer, totals), `store/useCartStore.persist.test.ts` (only the items are saved, with an in-memory stand-in for the browser's storage)
  - `cartCount` and `cartTotal` in `store/useCartStore.ts`, used by both cart icons, the cart drawer and the order summary (the same sums were written in 4 places)
  - README "Testing" and the pre-PR checks include `npm test`
- Learned:
  - A test that depends on today's date breaks on its own one day: pass a fixed date in instead
  - Fix ERESOLVE at the cause (here an outdated `@types/node`), never with `--force`
  - A `.ts` config with `import` is read as CommonJS in this project; `.mts` makes it an ES module (Vite warned)
  - zustand's `persist` reads `window.localStorage` and switches itself off without it: in Node, a test of what's saved needs a stand-in `window`
- Merged (PR #47); after the merge: 82 unit tests on main, 54/54 e2e on the live site
- Next: #41 (remove the unused phone code in the hero); #21 (CI: lint, typecheck, unit and e2e tests on every PR)

## 2026-12-17 — Live test runs keep their results; flaky store test (#44)

- Built:
  - `e2e/store.spec.ts`: "Back leaves the store" waits for the slider's final value in the URL before pressing Back
  - `npm run test:e2e:live` (`scripts/test-live.sh`, `playwright.live.config.ts`): the e2e tests against the live site, each run's results in `test-results-live/<date>_<time>/` (ignored by git); README "Testing" updated
  - PR #43 (#7) merged before this; 53/54 tests passed on the live site, the failure is #44
- Learned:
  - Playwright clears its results folder at the start of every run: a rerun deletes the trace of the failure you wanted to look at
  - A rare failure can't be ruled out by a few tries, by hand or by a script; a test that waits for the exact final state can't press too early
- Problems: [Store test failed once on live](DEBUG.md#2026-12-17--store-test-back-leaves-the-store-failed-once-on-the-live-site-44)
- Next: merge; #19 (Vitest); #41 (hero shoes on phones); #46 (can a very fast Back after a filter change land back in the store? low priority)

## 2026-12-17 — Checkout form: checks, labels, card formatting (#7)

- Built:
  - `lib/checkoutValidation.ts`: plain rules and formatting (required fields, email shape, 13–19 digit card number, `MM / YY` not in the past, 3–4 digit CVV, card brand from the first digits), ready for Vitest (#19)
  - `components/checkout/CheckoutForm/CheckoutForm.tsx`: a real `<form>` with visible labels, `autocomplete`, number keypads, errors under each field, focus on the first mistake, auto-spaced card number and expiry, Visa / Mastercard / Amex icon (react-icons, already installed), hint "Demo: any card number works"
  - e2e (`e2e/checkout.spec.ts`): empty and wrong details place no order, a filled form places it with Enter, formatting and brand icon, Enter with a missing shipping field, PayPal ignores the card fields, every field and button has a name and an order works at desktop and phone size (54 tests)
  - After review: the payment section shows at once (before, a missing shipping field could never show its error), payment buttons say which one is chosen (`aria-pressed`), ADR 0003
  - PR #42 (#37) merged before this; all 46 tests passed on the live site
- Learned:
  - For a demo, strict rules hurt: no card-number checksum, so a visitor's made-up number works
  - `form.elements.namedItem(name)` finds a field by its name, no refs needed
- Problems: [Checkout placed any order](DEBUG.md#2026-12-17--checkout-placed-an-order-with-empty-or-nonsense-details-7)
- Next: Ben's preview test, merge; #19 (Vitest: unit tests for `lib/storeQuery.ts` and `lib/checkoutValidation.ts`); #41 (hero shoes on phones)

## 2026-12-17 — Hero shoe stays open on height-only resizes (#37)

- Built:
  - `components/home/Hero/Hero.tsx`: the hero resets an open shoe only when the window width changes; the reset stops an open animation still running (it overwrote the reset) and unlocks scrolling
  - `app/page.tsx`: the open shoe's title animation is rebuilt when the window size changes, measured in page coordinates, so the title still lands 50 px below the 3D viewer
  - e2e (`e2e/hero-resize.spec.ts`, tablet sideways 1024x768): height-only resize keeps the shoe open (failed before), width change still closes it with all panels back to equal widths and scrolling unlocked (failed before: a running open animation overwrote the reset), the title lands in place with no height change, after one and mid-scroll (the last two fail without the title fix); 41 + 5 new = 46 tests
  - PR #40 (#39) merged before this; all 41 tests passed on the live site
- Learned:
  - A `resize` event can be a height-only change (a browser panel, a tablet toolbar hiding): react to the width only when the layout depends on it, and anything measured from the height must be measured again
  - Fixing one thing can expose another: the shoe staying open meant the title animation's end point, measured once, could now go stale (found in review, confirmed by a test)
- Problems: [Hero shoe closed on height changes](DEBUG.md#2026-12-17--an-open-hero-shoe-closed-when-only-the-window-height-changed-37)
- Next: Ben's preview test, merge; #41 (hero shoes on phones: open them, or remove the dead phone code)

## 2026-12-17 — Back to the store keeps the scroll position (#39)

- Built:
  - `components/store/StoreGrid/StoreGrid.tsx`: removed the fake 0.8 s loading state; the store shows its shoes at once
  - e2e (`e2e/store.spec.ts`): Back from a product returns to the same scroll position, with that shoe in view, at desktop and phone size and on a slow phone (4x slower CPU) (39 tests); each fails on the old code
  - After review: ADR 0002 updated; store tests find shoes by the `data-shoe-card` marker and check exact URLs
  - After Ben's preview test (Back landed in the middle in a big window): `components/shared/ShoeCard/ShoeCard.tsx` gives the card image its size (810x810), so cards are full height before the images are drawn; the scroll tests scroll the last row to the top, stay on the product a moment, and run in a 1920x1080 window too; a test checks every card image is 810x810 (41 tests)
  - PR #38 (#27) merged before this; all 36 tests passed on the live site
- Learned:
  - The browser restores the scroll position on Back by itself, if the page is as tall as before when it does; an image without `width`/`height` counts as 0 px tall until it is drawn
  - Measuring (log every `scrollTo` and the page height) beat guessing: the obvious suspect, the scroll-to-top calls, wasn't the cause
  - A test must be able to fail: the first phone test used page 2, where the bug can't happen (5 shoes, fewer than the 6 placeholders), so it passed on the old code too. Running it on the old code caught that
- Problems: [Back started at the top](DEBUG.md#2026-12-17--back-to-the-store-started-at-the-top-of-the-list-not-where-the-visitor-was-39)
- Next: Ben's preview test, merge; then #7, #37 or #35

## 2026-12-11 — Store page and filters in the URL (#27)

- Built:
  - `lib/storeQuery.ts`: plain functions `parseStoreQuery` (URL → checked values), `storeQueryString` (values → URL, defaults left out, brands sorted), `storeLimits` and `storePage` (filtering and paging), ready for Vitest (#19); decision in `docs/decisions/0002-store-state-in-the-url.md`
  - `components/store/StoreGrid/StoreGrid.tsx` reads its state from `useSearchParams`; `app/store/page.tsx` wraps it in `<Suspense>` (Next requires it on a static page) with a skeleton fallback, so the first HTML isn't empty
  - e2e (`e2e/store.spec.ts`): Back from a product, reload keeps page and filters (panel opens by itself), filters add no Back steps, page numbers are Back steps, panel closed without filters, Clear filters, invalid URL values, the first HTML shows the store (36 tests)
  - After Ben's preview test: filters no longer add Back steps (one Back leaves the store), and the filter panel opens when a filter is active; ADR 0002 updated
  - "Clear filters" (Ben's request): top-right on the "Brand" heading line, only while a filter is active, so showing it doesn't move the list; no Back step
- Learned:
  - `router.push` adds a Back step, `router.replace` doesn't. "Back undoes a filter" sounded right in the issue, but in use it meant one Back press per filter change: test the feel, not only the spec
  - Updating the URL is an async navigation: a controlled input reading the URL flickers back until it finishes; React 19 `useOptimistic` shows the new value meanwhile
  - `useSearchParams` on a static page needs a `<Suspense>` boundary, or the production build fails (dev hides it)
- Problems: [Back returned to page 1](DEBUG.md#2026-12-11--back-from-a-product-always-returned-to-store-page-1-27-pr-38)
- Next: Ben's preview test, merge; the price slider has no accessible name (#9/#10); Back loses the list's scroll position (#39)

## 2026-12-11 — ESLint and Prettier, lint errors to 0 (#18)

- Built:
  - ESLint 10 with Next 16's flat config (`eslint.config.mjs`: core-web-vitals + typescript + eslint-config-prettier), Prettier 3; scripts `lint`, `typecheck`, `format`, `format:check` (README "Scripts")
  - Lint 20 errors / 18 warnings → 0 errors / 6 warnings (the 6: `<img>` → `next/image`, left for #16)
  - Bug fixes: internal links switch pages without a full reload, footer "New Drops" works outside the home page
  - Refactors without a visible change: Create page component no longer remounted every render, store page change scrolls to top without an effect, cart "Are you sure?" resets by itself (`key`) whoever closes the drawer
  - Cleanups: unused code (one left from #32), real types instead of `any`, derived state instead of setState in effects, `hooks/useIsClient.ts`, camera/controls from the `useFrame` state
  - Review fixes: test window fields typed once (`e2e/helpers/window-globals.d.ts`), Create cart test checks the picture in the cart drawer, a logged error instead of a silent empty screenshot
  - e2e: navigation (no reloads, footer, mobile menu), cart "Are you sure?", store pagination, Create page cart picture (27 tests)
  - Prettier formatting in its own commit, so the real changes stay readable
- Learned:
  - Next 16 removed `next lint`: run the ESLint CLI with a flat config
  - The React Compiler hook rules are strict: most errors were extra renders, not crashes; for each one decide "bug, better pattern, or justified exception" (one `eslint-disable` with its reason: loading localStorage after hydration)
  - A test for a behaviour that already works must still be able to fail: break the code on purpose once and watch it go red
- Problems: [footer "New Drops" did nothing](DEBUG.md#2026-12-11--footer-new-drops-link-did-nothing-outside-the-home-page-18-pr-36); found on the way: #37 (hero shoe may close on phone address-bar resize)
- Next: review, preview test, merge; then #21 (CI runs lint, typecheck and tests)

## 2026-12-11 — Viewers stop changing the shared 3D models (#32)

- Built:
  - `hooks/useModelCopy.ts`: `copyModel` (plain function) + `useModelCopy` hook: a private copy of a cached scene, one new material per mesh, freed on unmount; `doubleSidedCopy` shared by hero and product page
  - `components/home/Shoe/Shoe.tsx`, `components/store/ItemView/ItemView.tsx`, `components/create/CustomizableShoe/CustomizableShoe.tsx` use it; product and Create pages center with `<Center precise={false}>` like the hero
  - e2e: `e2e/shared-models.spec.ts` (product page first vs second visit, hero with vs without its product page first, Create page guard); shared helpers in `e2e/helpers/model3d.ts`, hero shoes read from `data/shoes.ts`
  - `playwright.config.ts`: 2 workers, 3 min timeout (software WebGL is CPU-heavy)
  - `components/shared/ShowAfterCameraFit/`: moved out of the hero, also used on the product page (no one-frame close-up flash); e2e flash tests for product pages and hero (19 e2e tests)
- Learned:
  - One bug pattern can live in several places: the product page had the #31 bug too
  - Check the data before calling a test too loose: only Hawaii's model is metallic, so only Hawaii showed the material change
  - Parallel tests can slow each other down so much that they time out: measure one alone before blaming the code (58.8 s with the change vs 55.3 s without)
- Problems: [hero paler after product page](DEBUG.md#2026-12-11--hero-shoe-looks-paler-after-visiting-its-product-page-32-pr-34), [product page framed wrong on first visit](DEBUG.md#2026-12-11--product-page-3d-shoe-framed-wrong-on-first-visit-32-pr-34)
- Next: preview test by Ben and merge; then #7 (checkout card fields) or #29 (Draco decoder from Google's CDN)

## 2026-12-11 — Fix hero 3D shoes on first open, first e2e test (#31)

- Built:
  - #31: `components/home/Shoe/Shoe.tsx` clones the cached model and centers it with drei `<Center>`, so the first open looks like every later open
  - Playwright set up (start of #20): `playwright.config.ts` (production build, software WebGL), `e2e/hero-model.spec.ts` compares the 3D canvas on first open vs reopen for the 3 hero shoes; `npm run test:e2e`
- Learned:
  - React runs child layout effects before parent effects: drei `<Bounds>` measured before our `useEffect` centered the model
  - Libraries can cache and share objects (`useGLTF`): change a copy, not the original
  - A unit test cannot catch a render-order bug; the right test was a real browser
  - Screenshot tests need a fixed page state (same scroll, animations finished, overlays masked) or they flake
- Problems: [hero 3D shoes framed wrong](DEBUG.md#2026-12-11--hero-3d-shoes-framed-wrong-on-first-open-31); the first version of the test was flaky (page overlays and a still-running close animation in the screenshot) → fixed scroll position, waits, masks
- Problems (2): [twitch while scrolling](DEBUG.md#2026-12-11--hero-3d-shoe-twitches-while-scrolling-31-pr-33), caused by my first fix (`<Center>` measured a different box than `<Bounds>`); found from Ben's screen recording, fixed with `precise={false}`, plus a per-frame e2e test
- Next: #32 (same cache problem on the product page)

## 2026-12-11 — Security update, cleanup and smaller 3D models (#1–#4)

- Built:
  - #1: updated `next` 16.2.1 → 16.5.1 (pinned exactly) and ran `npm audit fix`: 9 vulnerabilities (2 critical, 5 high) → 0
  - #4: added `app/icon.svg` as the favicon and removed the broken `/images/icon.ico` path; stopped tracking 11 `.DS_Store` files
  - #2: deleted 24 unused `.glb` models, 3 unused Satoshi fonts and the unused `ModelLoader` component (~23.5 MB)
  - #3: new `scripts/compress-models.sh` (WebP textures, then meshopt); `puma-rs-x-xtra-hot` 16.5 → 3.7 MB, `custom-shoe` 12.3 → 1.8 MB, plus `nike-react-presto`, `vans-old-skool`, `nike-tc-7900`
  - `public/` went from 77 MB to 29 MB
- Learned:
  - glTF models can be compressed with Draco or meshopt; drei decodes meshopt with a bundled decoder, but fetches the Draco decoder from Google's CDN (see [ADR 0001](decisions/0001-meshopt-for-3d-models.md))
  - Next.js picks up `app/icon.*` by file name: no manual `<link>` or metadata path needed
- Problems: [missing favicon](DEBUG.md#2026-12-11--missing-favicon-4); [compressed models came out bigger](DEBUG.md#2026-12-11--compressed-model-came-out-bigger-3)
- Next: test on the Vercel preview and merge; then #29 (self-host the Draco decoder) and the setup issues (#18 lint, #19 Vitest, #20 Playwright)
