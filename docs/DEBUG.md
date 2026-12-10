# Debug log

Solved bugs and what they taught me. Newest at the top.

## 2026-12-11 — Missing favicon (#4)
- Symptom: no icon in the browser tab
- Error: `GET /images/icon.ico 404 (Not Found)`
- Cause: `metadata.icons` in `app/layout.tsx` pointed to a file that was never added to `public/`
- Fix: added `app/icon.svg`; Next.js finds `app/icon.*` by file name and adds the `<link rel="icon">` itself, so the manual path was removed (commit 4ca90714, PR for #1–#4)
- Lesson: prefer Next.js file conventions (`app/icon.*`, `app/opengraph-image.*`): the link only exists when the file does, so a typo in a hand-written path can't 404

## 2026-12-11 — Compressed model came out bigger (#3)
- Symptom: after compressing, `moon-boot.glb` grew from 2.3 MB to 11 MB and `nike-dusty-olive.glb` from 1.6 MB to 3.8 MB; WebP after meshopt also made `puma-rs-x-xtra-hot.glb` grow from 5.0 to 8.8 MB
- Error: `warn: Decoded EXT_meshopt_compression. Further compression will be lossy.`
- Cause: those two models were already Draco-compressed; the tool decodes Draco and re-encodes with meshopt, which was less compact for them. Running the WebP step after meshopt decodes the geometry again
- Fix: run WebP first, then meshopt; the script keeps the original when the result is not smaller (commit ea293969, PR for #1–#4)
- Lesson: check what compression a file already uses (`gltf-transform inspect`) before compressing, and always compare sizes
