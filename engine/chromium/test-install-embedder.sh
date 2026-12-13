#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd -- "$SCRIPT_DIR/../.." && pwd)"
SOURCE_OVERLAY="$REPO_ROOT/engine/ahm_embedder/chromium"
WORKDIR="$(mktemp -d)"
trap 'rm -rf "$WORKDIR"' EXIT

# install-embedder.sh expects a Chromium checkout. A minimal marker directory
# is enough to test the overlay staging logic without downloading Chromium.
mkdir -p "$WORKDIR/src/.git"
AHM_CHROMIUM_WORKDIR="$WORKDIR" bash "$SCRIPT_DIR/install-embedder.sh"

TARGET_OVERLAY="$WORKDIR/src/ahm_embedder"
for required in BUILD.gn main.cc profile_context.h profile_context.cc \
                profile_manager.h profile_manager.cc \
                web_contents_tabs.h web_contents_tabs.cc; do
  if [[ ! -f "$TARGET_OVERLAY/$required" ]]; then
    echo "Missing staged embedder file: $required" >&2
    exit 1
  fi
done

diff -qr "$SOURCE_OVERLAY" "$TARGET_OVERLAY"
echo "AHM Chromium overlay staging test passed."
