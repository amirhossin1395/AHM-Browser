# © 2026 AHM Browser
#!/usr/bin/env python3
"""Verify the single AHM Browser version across build targets."""
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
EXPECTED = "1.0.0"

def main() -> int:
    desktop = json.loads((ROOT / "desktop/package.json").read_text(encoding="utf-8"))
    android = (ROOT / "android/app/build.gradle").read_text(encoding="utf-8")
    cmake = (ROOT / "engine/CMakeLists.txt").read_text(encoding="utf-8")
    android_match = re.search(r'versionName\s+"([^"]+)"', android)
    engine_match = re.search(r'project\(AHMEngineCore VERSION ([^ )]+)', cmake)
    values = {
        "desktop": desktop.get("version"),
        "android": android_match.group(1) if android_match else None,
        "engine": engine_match.group(1) if engine_match else None,
    }
    mismatches = {name: value for name, value in values.items() if value != EXPECTED}
    if mismatches:
        raise SystemExit(f"Expected {EXPECTED}; version mismatch: {mismatches}")
    print(f"AHM Browser version check passed: {EXPECTED}")
    return 0

if __name__ == "__main__":
    raise SystemExit(main())
