#!/usr/bin/env bash
# Compress .glb 3D models in place: WebP textures, then meshopt geometry.
# Order matters: running WebP after meshopt decodes the geometry and undoes the compression.
# A model is only replaced if the result is smaller.
# drei's useGLTF decodes meshopt out of the box (decoder is bundled, no CDN).
# Mesh names are kept, so the customizer (data/meshParts.ts) still finds each part.
# Why meshopt: docs/decisions/0001-meshopt-for-3d-models.md
#
# Usage: scripts/compress-models.sh path/to/model.glb [more.glb ...]
set -euo pipefail

# Exact version so results are reproducible
CLI="@gltf-transform/cli@4.5.1"

if [ "$#" -eq 0 ]; then
  echo "Usage: $0 model.glb [more.glb ...]" >&2
  exit 1
fi

# Check every argument before changing any file
for model in "$@"; do
  if [ ! -f "$model" ]; then
    echo "Missing file: $model" >&2
    exit 1
  fi
  if [[ "$model" != *.glb ]]; then
    echo "Not a .glb file: $model" >&2
    exit 1
  fi
done

tmp_dir=$(mktemp -d)
trap 'rm -rf "$tmp_dir"' EXIT

for model in "$@"; do
  npx -y "$CLI" webp "$model" "$tmp_dir/webp.glb"
  npx -y "$CLI" meshopt "$tmp_dir/webp.glb" "$tmp_dir/out.glb"

  # Models already using Draco can come out bigger after decoding: keep the smaller file
  old_size=$(wc -c < "$model")
  new_size=$(wc -c < "$tmp_dir/out.glb")
  if [ "$new_size" -lt "$old_size" ]; then
    mv "$tmp_dir/out.glb" "$model"
    echo "Compressed: $model ($old_size -> $new_size bytes)"
  else
    echo "Kept original (compressed was not smaller): $model"
  fi
done
