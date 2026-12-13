#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd -- "$SCRIPT_DIR/../.." && pwd)"
WORKDIR="${AHM_CHROMIUM_WORKDIR:-"$HOME/.cache/ahm-chromium"}"
SRC_DIR="$WORKDIR/src"
SOURCE_OVERLAY="$REPO_ROOT/engine/ahm_embedder/chromium"
TARGET_OVERLAY="$SRC_DIR/ahm_embedder"

if [[ ! -d "$SRC_DIR/.git" ]]; then
  echo "Chromium source is missing. Run engine/chromium/sync.sh first." >&2
  exit 2
fi
if [[ ! -f "$SOURCE_OVERLAY/BUILD.gn" || ! -f "$SOURCE_OVERLAY/main.cc" ]]; then
  echo "AHM Chromium overlay is incomplete." >&2
  exit 3
fi

rm -rf "$TARGET_OVERLAY"
mkdir -p "$TARGET_OVERLAY"
# Copy the complete embedder overlay, including every source/header listed by BUILD.gn.
# Copying only BUILD.gn and main.cc leaves the target with missing .cc/.h files.
cp -a "$SOURCE_OVERLAY/." "$TARGET_OVERLAY/"
printf 'Installed AHM GN overlay at %s\n' "$TARGET_OVERLAY"
