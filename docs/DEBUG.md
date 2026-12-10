# Debug log

One entry per bug fixed: symptom, error, cause, fix, lesson. Newest first.

## 2026-12-11: Missing favicon (#4)

- **Symptom:** no icon in the browser tab.
- **Error:** `404` for `/images/icon.ico` in the Network tab.
- **Cause:** `metadata.icons` in `app/layout.tsx` pointed to a file that was never added to `public/`.
- **Fix:** added `app/icon.svg`; Next.js finds `app/icon.*` by file name and adds the `<link rel="icon">` itself, so the manual path was removed.
- **Lesson:** prefer Next.js file conventions (`app/icon.*`, `app/opengraph-image.*`) over hand-written paths: a missing file then fails the build instead of 404ing silently.

## 2026-12-11: Compressed model came out bigger (#3)

- **Symptom:** after compressing, `moon-boot.glb` grew from 2.3 MB to 11 MB and `nike-dusty-olive.glb` from 1.6 MB to 3.8 MB.
- **Cause:** these models were already Draco-compressed. The tool decodes Draco and re-encodes with meshopt, which was less compact for these meshes. Also, running the WebP step *after* meshopt decodes the geometry again (warning: "Decoded EXT_meshopt_compression").
- **Fix:** run WebP first, then meshopt; the script keeps the original file when the result is not smaller.
- **Lesson:** check what compression a file already uses (`gltf-transform inspect`) before compressing, and always compare sizes.
