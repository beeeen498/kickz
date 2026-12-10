# Devlog

Short dated entries: what changed, which files, why. Newest first.

## 2026-12-11: Security update, cleanup and smaller 3D models (#1–#4)

- **Security (#1):** updated `next` 16.2.1 → 16.5.1 and ran `npm audit fix`. `npm audit` went from 9 vulnerabilities (2 critical, 5 high) to 0. Files: `package.json`, `package-lock.json`.
- **Favicon (#4):** `app/layout.tsx` pointed to `/images/icon.ico`, which did not exist. Added `app/icon.svg` (Next.js serves it automatically) and removed the broken path.
- **`.DS_Store` (#4):** 11 files were tracked in Git despite `.gitignore`. Untracked with `git rm --cached`.
- **Unused files (#2):** deleted 24 unused `.glb` models, 3 unused Satoshi fonts and the unused `ModelLoader` component (~23.5 MB).
- **3D model compression (#3):** new `scripts/compress-models.sh` (WebP textures, then meshopt geometry; keeps the original if the result is not smaller). `puma-rs-x-xtra-hot` 16.5 → 3.7 MB, `custom-shoe` 12.3 → 1.8 MB, plus `nike-react-presto`, `vans-old-skool`, `nike-tc-7900`. Checked with before/after screenshots and the customizer presets.
- **Result:** `public/` went from 77 MB to 29 MB.
- **Found along the way:** most models use Draco, whose decoder drei downloads from Google's CDN → issue #29.
