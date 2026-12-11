# Debug log

Solved bugs and what they taught me. Newest at the top.

## 2026-12-11 — Hero 3D shoe twitches when it appears (#31, PR #33)
- Symptom: after the #31 fix, a hero shoe appeared from the wrong camera for a moment, then jumped into place
- Error: no error; a temporary per-frame probe showed the first visible frame at the default camera (0,0,5), the fitted camera one frame later. Same on `main` (hidden there behind the bigger #31 bug)
- Cause: drei `<Bounds>` `fit()` only sets a goal; `useFrame` moves the camera on the 2nd frame (START → ACTIVE → apply), even with `maxDuration={0}`. A new model's first frame is slow (shader compile, texture upload), so the wrong frame stays on screen long enough to see
- Fix: `ShowAfterCameraFit` keeps the model invisible for the first 2 frames; the probe then showed no visible frame with the default camera ([PR #33](https://github.com/beeeen498/kickz/pull/33))
- Lesson: "no animation" settings can still apply changes a frame late; measure per frame (camera, visibility) instead of judging from screenshots. If a drei update changes Bounds' timing, re-check this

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
