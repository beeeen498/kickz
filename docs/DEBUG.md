# Debug log

Solved bugs and what they taught me. Newest at the top.

## 2026-12-17 — A hero shoe could open at phone size after the window shrank (#41)

- Symptom: none seen by visitors; found in code review. Click a hero shoe on a wide window while scrolled down, shrink the window to phone width before the page is back at the top, then scroll up: the shoe opened at phone size, half laid out (the other panels didn't fold away)
- Error: none; the e2e check found the 3D viewer (`canvas`) where there should be none
- Cause: the 800 px rule was only checked on the click. Opening waits until the page is back at the top, and a resize can stop that scroll on its way, so the wait can end much later, at any width
- Fix: check the rule again right before the shoe opens (`Hero.tsx`); e2e test that fails without it
- Lesson: a rule checked before a wait must be checked again after it; "this code never runs" needs proof for every path in, including the delayed ones

## 2026-12-17 — Store test "Back leaves the store" failed once on the live site (#44)

- Symptom: after merging PR #43, 1 of 54 tests failed against the live site; 3 reruns passed, and Ben couldn't make it happen by hand (3 fast Back presses after the slider, always back on the home page)
- Error: `expect(page).toHaveURL(expected) failed` after `page.goBack()`; where the page landed is unknown: the rerun cleared `test-results/`, trace included
- Cause (likely, not confirmed): the test pressed Back once the URL had _any_ `max=`, which is true after the first step of the slider drag, while later URL updates (each a moment after its change) were still on their way. The old test then passed 30/30 on the live site too, so the failure is rare (1 in 34 live runs of the old test)
- Fix: the test waits for the slider's final value in the URL before pressing Back (30/30 locally and live). `npm run test:e2e:live` (`scripts/test-live.sh`) keeps each live run's results in its own dated folder, so a rerun can't delete a failure's trace again
- Not ruled out: a real race when a visitor presses Back very quickly after a filter change; the fixed test waits for the final URL, so it no longer checks that case → #46
- Lesson: before rerunning a failed test, keep its results: the trace was recorded and then deleted by the rerun. If this test fails again, reopen #44 with the trace

## 2026-12-17 — Checkout placed an order with empty or nonsense details (#7)

- Symptom: "Place Order" worked with empty card fields, a wrong email, any card number, month 13 or a past date; Enter did nothing; fields had only placeholders (no labels), so screen readers couldn't name them
- Error: no error; the new e2e tests couldn't even find the fields by label
- Cause: the checkout was a `<div>` with inputs and a click handler that placed the order without checking anything
- Fix: a real `<form>` (Enter submits) with labelled fields, autofill and number keypads; rules in `lib/checkoutValidation.ts`; errors under each field after the first "Place Order", the cursor on the first mistake; card number and expiry formatted while typing, brand icon. Friendly for a demo (Ben's call, [ADR 0003](decisions/0003-demo-friendly-checkout.md)): any 13–19 digit card number works, a hint says so. Review found that the payment section (with "Place Order") only showed once every shipping field had text, so a missing shipping field could never show its error and Enter did nothing there: the whole form now shows at once
- Lesson: React's lint rules caught two real problems on the first try (reading a ref while drawing, choosing a component while drawing); the simpler code without them was also shorter

## 2026-12-17 — An open hero shoe closed when only the window height changed (#37)

- Symptom: on a wide screen (desktop, tablet sideways), an open hero shoe snapped shut when the window got taller or shorter, e.g. a browser panel opening at the bottom or a tablet toolbar hiding while scrolling
- Error: no error; the e2e test at 1024x768 found no 3D viewer after a height-only resize
- Cause: `components/home/Hero/Hero.tsx` reset the hero on every `resize` event, but the layout only depends on the width
- Fix: remember the width and reset only when it changes. Review found a side effect: the shoe's title animation measured its end point once, so with the shoe now staying open, a height change made the title land 50 px off; it is now rebuilt on resize, measured in page coordinates (a test failed before). A new "clean reset" check also proved an older issue: a width change during the 0.5 s open animation let the still-running animation overwrite the reset (a panel stayed full width); the reset now stops running animations first and unlocks scrolling, which the stopped animation would have done
- Also found: the issue suspected phones (address bar), but hero shoes can't be opened at 800 px wide or less at all, and the phone-only expand code never runs → #41
- Lesson: check a suspected bug in the real flow before fixing it: the first test (phone size) failed in its setup, because on phones the shoe never opens

## 2026-12-17 — Back to the store started at the top of the list, not where the visitor was (#39)

- Symptom: store → scroll down to a shoe → open it → Back: the right store page, but scrolled near the top; the shoe was out of view
- Error: no error; the e2e test measured 906 px before and 580 px after Back
- Cause: the store always showed 6 placeholder cards for 0.8 s (a fake loading state: the shoes are in the code). On Back the page was only 1480 px tall, so in a 900 px window the browser could restore at most 580 px. Found by logging every `scrollTo` call and the page height after Back. The two `scrollTo(0, 0)` calls run before the browser's restore, so they didn't matter; shortening the wait to 0 didn't help either (the first frame still drew placeholders)
- Fix: removed the fake loading state, so the shoes show at once (Ben's choice); the skeleton stays only as the Suspense fallback in the first HTML
- Second cause, found by Ben on the preview (Mac + Chrome, big window, after looking at a shoe for a while): Back landed in the middle. At 1920x1080 it landed at 580 px instead of 1435, every time. A card's height comes only from its image (name and button float on top), and when Back comes after ~1.5 s away, the browser restores the scroll before the images are drawn; without them the store is 1660 px tall instead of 2576. Smaller windows lose less height, so my tests (1400x900, Back at once) missed it. Fix: `width`/`height` 810 on the card image (all 17 are 810x810 squares, checked by a test), so the card is full height before the image arrives; the look is unchanged (every card and image measured the same)
- Also: my first idea (CSS `aspect-ratio: 1 / 1`) would have made the pictures ~40% bigger; measuring before and after caught it
- Lesson: the browser restores scroll on Back by itself, but only if the page is already as tall as before. Fake loading states and images without a size take that away. Test like a visitor (big window, a moment on the product page), and measure before guessing (the scroll-to-top calls looked guilty and weren't)

## 2026-12-11 — Back from a product always returned to store page 1 (#27, PR #38)

- Symptom: on `/store` page 2, open a product, press Back: the store showed page 1 again (reported by Ben while testing PR #30). Reload or a shared link also lost the filters
- Error: no error; the e2e test found page 1 active after Back
- Cause: the page number and filters lived only in React state; Back loads `/store` again, the component starts fresh, and the state starts at its defaults
- Fix: page and filters in the URL (`/store?brand=Nike&max=150&page=2`), parsed and checked by `lib/storeQuery.ts`; page changes `router.push` (Back steps), filter changes `router.replace` (Back leaves the store in one press, Ben's choice after testing); `useOptimistic` shows changes at once while the URL updates; decision in [ADR 0002](decisions/0002-store-state-in-the-url.md) ([PR #38](https://github.com/beeeen498/kickz/pull/38))
- Also found by the tests: with state read from the URL, a clicked checkbox unticked for a moment (the URL updates a moment after the click) → `useOptimistic`; with `push` for the slider, one drag added 19 Back steps, and with only `replace` (found in review) Back could not undo a price change and skipped page 2 → one Back step per drag
- Lesson: state the visitor expects to survive Back, reload or sharing belongs in the URL, not in component state. And a URL is outside input: check every value against what exists

## 2026-12-11 — Internal links reloaded the whole app (#18, PR #36)

- Symptom: "New Drops" in the header and mobile menu (on every page but home) and "View All" on the home page made the browser load the site from scratch: a white flash, the hero entrance animation again, 3D models downloaded again
- Error: lint `@next/next/no-html-link-for-pages` (3) and `no-location-assign-relative-destination` (2); the new e2e test's page mark was gone after the click
- Cause: plain `<a href="/...">` (and `window.location.href = ...`) is a normal browser navigation; only Next's `<Link>` (or `router.push`) switches pages inside the running app
- Fix: `next/link` for the three links; the home header's `window.location` fallback could never run (that header is only on the home page) and was removed. e2e `navigation.spec.ts` sets a mark on `window` before each click and checks it survives ([PR #36](https://github.com/beeeen498/kickz/pull/36))
- Lesson: in Next.js, every internal link is `<Link>`; a plain `<a>` works but quietly restarts the app

## 2026-12-11 — Footer "New Drops" link did nothing outside the home page (#18, PR #36)

- Symptom: on the store, product, Create or checkout page, clicking "New Drops" in the footer did nothing
- Error: no error; the new e2e test stayed on `/store#featured` instead of going to `/#featured`
- Cause: the footer link was `<a href="#featured">`, which means "the #featured section **of this page**"; only the home page has one. Lint could not flag it (it looks like an in-page link). Found while writing tests for the [full-reload links](#2026-12-11--internal-links-reloaded-the-whole-app-18-pr-36)
- Fix: `<Link href="/#featured">`; e2e `navigation.spec.ts` clicks it from the store page ([PR #36](https://github.com/beeeen498/kickz/pull/36))
- Lesson: a link's target depends on the page it's on; test links from every page they appear on, not only the home page. Lint finds some bugs; writing the test for a lint error found a worse one next to it

## 2026-12-11 — Hero shoe looks paler after visiting its product page (#32, PR #34)

- Symptom: after opening a product page, the same shoe in the home hero looked different (Hawaii: paler, less metallic) than for a visitor who went straight to the hero
- Error: no error; the Playwright test measured 10.0% of hero canvas pixels different with vs without visiting the product page first
- Cause: `useGLTF` caches one scene per model file and every page shares it. The product page (`ItemView`) changed that shared scene's materials (roughness 0.6, metalness 0.1), so every later viewer drew the changed shoe. Only Hawaii showed it: its model is exported fully metallic (metalness 1); Jordan and Dunk Low are already non-metal, so forcing 0.1 barely changes them. The Create page (`CustomizableShoe`) replaced the shared scene's materials too, with no visible effect (colors are reloaded every visit)
- Fix: `hooks/useModelCopy.ts` gives every viewer its own copy of the scene, with a new material per mesh (the Create shoe's 24 parts share one material, so per-part colors need one each); hero, product and Create pages use it ([PR #34](https://github.com/beeeen498/kickz/pull/34))
- Lesson: same as #31: never change objects a library caches and shares. And a test that passes for some inputs isn't automatically too loose: check the data (here, the materials in the model files) before tightening it

## 2026-12-11 — Product page 3D shoe framed wrong on first visit (#32, PR #34)

- Symptom: the first visit to a product page showed the 3D shoe wrong (Dunk Low: a giant close-up of the side); leaving and coming back showed it right
- Error: no error; the Playwright test measured 4.6–96% of canvas pixels different between first and second visit
- Cause: the same bug as the hero in #31. `ItemView` centered the cached scene in a `useEffect`, after drei `<Bounds>` had fitted the camera to the un-centered model; the second visit reused the already-moved cached scene
- Fix: center the copy with `<Center precise={false}>` inside `<Bounds>`, like the hero ([PR #34](https://github.com/beeeen498/kickz/pull/34))
- Then (found by Ben on the preview): the product page still flashed a huge shoe for one frame while it appeared. Same cause as the hero's in #31: `<Bounds>` moves the camera on the 2nd frame, so the 1st is drawn from the starting camera. Fix: `ShowAfterCameraFit` moved to `components/shared/` and used on the product page too. Test: the canvas's non-transparent share on every frame (71–81% for one frame without the fix, 10–18% settled); it now covers the hero as well, which had the fix but no test
- Lesson: when a bug comes from a pattern (here: "fix up the cached model in useEffect"), search for every copy of the pattern; the product page had the hero's bug all along, including the one-frame flash. When a fix is applied in one viewer, ask which other viewers need it
- Also: two test problems on the way, not app bugs: the test compared a 300×150 canvas (browser default, before R3F sized it) after pressing Back → the helper now waits until the canvas fills its box; and 4 software-WebGL browsers at once overloaded the Mac (slowest test 1 → 4 min) → 2 workers

## 2026-12-11 — Hero 3D shoe twitches while scrolling (#31, PR #33)

- Symptom: after the first #31 fix, the hero shoe twitched (jumped ~20 px for a moment) while scrolling down to it. Ben's screen recording showed one-frame jumps of the shoe and its "Drag to rotate" label
- Error: no error; a per-frame probe (camera direction in `scene.onAfterRender`) showed the camera aiming at two different points, flipping for one frame on every scroll step (23 times in one scroll)
- Cause: **introduced by my own fix.** drei `<Center>` measures a _precise_ box by default; `<Bounds>` measures a loose box, so Bounds thought the center was at (-0.51, 0.17) while `OrbitControls` aims at (0,0,0). R3F re-measures the canvas on scroll, `observe` makes Bounds re-fit each time, and each re-fit aimed the camera at its own center for one frame before OrbitControls aimed it back. The old code centered with the same loose box as Bounds, so it never had this
- Also found: Bounds moves the camera only on the 2nd frame after a fit, so a new model's first frame was drawn from the default camera (close-up). `ShowAfterCameraFit` hides the model for those frames
- Fix: `<Center precise={false}>` (same box as Bounds → both agree on (0,0,0)); e2e test tracks the label on every frame while scrolling ([PR #33](https://github.com/beeeen498/kickz/pull/33))
- Lesson: my first per-frame probe logged camera _position_ only and missed a _rotation_ change; log what is actually rendered. And when the user still sees the bug, the test doesn't reproduce their symptom: get a recording before changing more code. A test only counts after it has failed on the broken code (the first label test passed on both, because it measured the wrong element)

## 2026-12-11 — Hero 3D shoes framed wrong on first open (#31)

- Symptom: the first time a hero shoe was opened, its 3D model was zoomed/flipped (Dunk Low) or tilted (Jordan, Hawaii); after closing and reopening it looked right
- Error: no error message; the Playwright test measured 8–64% of canvas pixels different between first open and reopen
- Cause: `useGLTF` caches one scene per model file. `Shoe.tsx` centered that cached scene in a `useEffect`, but drei `<Bounds fit>` fits the camera in a `useLayoutEffect`, which runs first. So the first open framed the un-centered model; later opens reused the already-moved cached scene and looked right. Found by testing hypotheses one at a time: preloading changed nothing (not a loading/resize issue); centering before the fit fixed it
- Fix: each viewer works on a clone of the cached scene (never mutating the shared one) and drei `<Center>` centers it in a layout effect that runs before `<Bounds>` fits ([PR #33](https://github.com/beeeen498/kickz/pull/33))
- Lesson: never mutate objects a library caches and shares (`useGLTF` scenes); and child layout effects run before parent ones, so "fix it up in useEffect" is too late for anything that measures on mount. Related: #32 (product page mutates the same cached scenes)

## 2026-12-11 — Missing favicon (#4)

- Symptom: no icon in the browser tab
- Error: `GET /images/icon.ico 404 (Not Found)`
- Cause: `metadata.icons` in `app/layout.tsx` pointed to a file that was never added to `public/`
- Fix: added `app/icon.svg`; Next.js finds `app/icon.*` by file name and adds the `<link rel="icon">` itself, so the manual path was removed (commit 4ca90714, [PR #30](https://github.com/beeeen498/kickz/pull/30))
- Lesson: prefer Next.js file conventions (`app/icon.*`, `app/opengraph-image.*`): the link only exists when the file does, so a typo in a hand-written path can't 404

## 2026-12-11 — Compressed model came out bigger (#3)

- Symptom: after compressing, `moon-boot.glb` grew from 2.3 MB to 11 MB and `nike-dusty-olive.glb` from 1.6 MB to 3.8 MB; WebP after meshopt also made `puma-rs-x-xtra-hot.glb` grow from 5.0 to 8.8 MB
- Error: `warn: Decoded EXT_meshopt_compression. Further compression will be lossy.`
- Cause: those two models were already Draco-compressed; the tool decodes Draco and re-encodes with meshopt, which was less compact for them. Running the WebP step after meshopt decodes the geometry again
- Fix: run WebP first, then meshopt; the script keeps the original when the result is not smaller (commit ea293969, [PR #30](https://github.com/beeeen498/kickz/pull/30))
- Lesson: check what compression a file already uses (`gltf-transform inspect`) before compressing, and always compare sizes
