# Devlog

What was done, session by session. Newest at the top.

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
