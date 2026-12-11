# 0001 — Compress 3D models with meshopt

- Date: 2026-12-11 / Status: accepted

## Context

Some `.glb` models were very large (16.5 MB and 12.3 MB), so the 3D viewers loaded slowly, mostly because of geometry, not textures. Models load with drei's `useGLTF`. Most existing models already use Draco compression. Issue #3.

## Options

- **Draco:** very small geometry. But drei downloads the Draco decoder from Google's CDN (`gstatic.com`) at runtime: an outside service with no time limit, and requests to Google.
- **meshopt:** slightly larger than Draco in some cases, but the decoder is bundled in `three-stdlib`, so drei decodes it with no extra download and no code change.
- **Textures only (WebP/resize):** no decoder needed, but textures were only ~1.5 MB of each file, so the gain is small.

## Decision

Use WebP textures + meshopt geometry for new compression (`scripts/compress-models.sh`). Keep a model's original file when the result is not smaller (some Draco models came out bigger).

## Consequences

- Big models are 70–85% smaller with no app code change, and customizer mesh names are unchanged
- WebP textures need `EXT_texture_webp` (all current browsers)
- 13 models still use Draco, so the CDN decoder is still needed for now → #29 (self-host the decoder)
