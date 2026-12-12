#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
WORKDIR="${AHM_CHROMIUM_WORKDIR:-"$HOME/.cache/ahm-chromium"}"
SRC_DIR="$WORKDIR/src"
OUT_DIR="out/AHM-Linux"

if [[ ! -d "$SRC_DIR" ]]; then
  echo "Chromium source is missing. Run engine/chromium/sync.sh first." >&2
  exit 2
fi
export PATH="$WORKDIR/depot_tools:$PATH"
export DEPOT_TOOLS_UPDATE=0

cd "$SRC_DIR"
REVISION="$(tr -d '[:space:]' < "$SCRIPT_DIR/CHROMIUM_REVISION")"
ACTUAL="$(git rev-parse HEAD)"
if [[ "$ACTUAL" != "$REVISION" ]]; then
  echo "Wrong Chromium checkout: expected $REVISION, got $ACTUAL. Run sync.sh." >&2
  exit 3
fi

gn gen "$OUT_DIR" --args='is_debug=false is_component_build=false symbol_level=1'
autoninja -C "$OUT_DIR" content_shell
printf '\nBuilt Chromium Content Shell: %s/%s/content_shell\n' "$SRC_DIR" "$OUT_DIR"
