#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
WORKDIR="${AHM_CHROMIUM_WORKDIR:-"$HOME/.cache/ahm-chromium"}"
REVISION="$(tr -d '[:space:]' < "$SCRIPT_DIR/CHROMIUM_REVISION")"
DEPOT_TOOLS="$WORKDIR/depot_tools"
SRC_DIR="$WORKDIR/src"

if [[ ! "$REVISION" =~ ^[0-9a-f]{40}$ ]]; then
  echo "CHROMIUM_REVISION must contain one full 40-character commit SHA." >&2
  exit 2
fi

mkdir -p "$WORKDIR"
if [[ ! -d "$DEPOT_TOOLS/.git" ]]; then
  git clone https://chromium.googlesource.com/chromium/tools/depot_tools.git "$DEPOT_TOOLS"
fi
export PATH="$DEPOT_TOOLS:$PATH"
export DEPOT_TOOLS_UPDATE=0

if [[ ! -d "$SRC_DIR/.git" ]]; then
  cd "$WORKDIR"
  fetch --nohooks chromium
fi

cd "$SRC_DIR"
git fetch origin "$REVISION"
gclient sync --revision="src@$REVISION" --with_branch_heads --with_tags --nohooks
gclient runhooks

ACTUAL="$(git rev-parse HEAD)"
if [[ "$ACTUAL" != "$REVISION" ]]; then
  echo "Chromium revision mismatch: expected $REVISION, got $ACTUAL" >&2
  exit 4
fi

printf 'AHM Chromium source is ready at %s\n' "$ACTUAL"
printf 'Source directory: %s\n' "$SRC_DIR"
