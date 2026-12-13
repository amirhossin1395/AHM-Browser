#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
WORKDIR="${AHM_CHROMIUM_WORKDIR:-"$HOME/.cache/ahm-chromium"}"
SRC_DIR="$WORKDIR/src"
OUT_DIR="out/AHM-Linux"

if [[ ! -d "$SRC_DIR/.git" ]]; then
  echo "Chromium source is missing. Run engine/chromium/sync.sh first." >&2
  exit 2
fi
export PATH="$WORKDIR/depot_tools:$PATH"
export DEPOT_TOOLS_UPDATE=0

REVISION="$(tr -d '[:space:]' < "$SCRIPT_DIR/CHROMIUM_REVISION")"
ACTUAL="$(git -C "$SRC_DIR" rev-parse HEAD)"
if [[ "$ACTUAL" != "$REVISION" ]]; then
  echo "Wrong Chromium checkout: expected $REVISION, got $ACTUAL. Run sync.sh." >&2
  exit 3
fi

bash "$SCRIPT_DIR/install-embedder.sh"
cd "$SRC_DIR"
gn gen "$OUT_DIR" --args='is_debug=false is_component_build=false symbol_level=1 content_shell_product_name="AHM Browser Engine" content_shell_version="0.1.0.0"'
autoninja -C "$OUT_DIR" ahm_embedder:ahm_chromium_bootstrap

OUTPUT="$SRC_DIR/$OUT_DIR/ahm_chromium_bootstrap"
if [[ ! -x "$OUTPUT" ]]; then
  echo "Build finished but expected executable is missing: $OUTPUT" >&2
  exit 4
fi
printf '\nBuilt AHM Chromium bootstrap: %s\n' "$OUTPUT"
