#!/usr/bin/env bash
set -euo pipefail

# IMPORTANT: This is an upstream Chromium Content Shell smoke build only.
# It is not the AHM Android application and must never be published as such.
SCRIPT_DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
WORKDIR="${AHM_CHROMIUM_WORKDIR:-"$HOME/.cache/ahm-chromium"}"
SRC_DIR="$WORKDIR/src"
OUT_DIR="out/AHM-Android"

if [[ ! -d "$SRC_DIR/.git" ]]; then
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

gn gen "$OUT_DIR" --args='target_os="android" target_cpu="arm64" is_debug=false is_component_build=false symbol_level=1'
autoninja -C "$OUT_DIR" content_shell_apk
APK="$SRC_DIR/$OUT_DIR/apks/ContentShell.apk"
if [[ ! -f "$APK" ]]; then
  echo "Content Shell smoke build finished but expected APK was not found: $APK" >&2
  exit 4
fi
printf '\nBuilt upstream Chromium Content Shell smoke-test APK: %s\n' "$APK"
printf 'This is NOT an AHM Browser APK. AHM Android embedder target is not implemented yet.\n'
