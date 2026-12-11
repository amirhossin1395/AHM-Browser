# © 2026 AHM Browser
"""Generate SHA-256 manifest for build artifacts (integrity only, not a signature)."""
from __future__ import annotations
import hashlib
import sys
from pathlib import Path

def digest(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as stream:
        for chunk in iter(lambda: stream.read(1024 * 1024), b""):
            h.update(chunk)
    return h.hexdigest()

def main() -> int:
    if len(sys.argv) != 2:
        print("usage: generate_checksums.py <artifact-directory>", file=sys.stderr)
        return 2
    root = Path(sys.argv[1]).resolve()
    if not root.is_dir():
        print(f"artifact directory not found: {root}", file=sys.stderr)
        return 2
    files = sorted(p for p in root.rglob("*") if p.is_file() and p.name != "SHA256SUMS.txt")
    if not files:
        print("no artifacts found", file=sys.stderr)
        return 1
    manifest = root / "SHA256SUMS.txt"
    lines = [f"{digest(p)}  {p.relative_to(root).as_posix()}" for p in files]
    manifest.write_text("\n".join(lines) + "\n", encoding="utf-8")
    print(f"wrote {manifest} with {len(files)} entries")
    return 0

if __name__ == "__main__":
    raise SystemExit(main())
