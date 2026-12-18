"""Rebuild the homepage film after changing the original WebPs (requires cwebp).

Run python3 .github/scripts/pack_hero.py, then bump the bundle URL version in
main.js. Use --check to verify the committed bundles (built with libwebp 1.6).
"""

import argparse
import struct
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2] / "assets/v5d/hero-frames"
FRAMES = 150
GROUP = 15
# Sample the moving phone and keyboard more often than the still spreadsheet.
PREVIEW = {*range(2, 67, 2), 70, 73, 77, 80, 82, 83, 84, 85, 90, 94, 97, 100,
           102, 106, 110, 114, 117, 120, 123, 128, 132, 136, 140, 144, 149}


def pack(folder, first, preview=False):
    # Each entry is a little-endian (offset, length) pair. Repeated frames
    # refer to the same bytes. Frame zero is already in the HTML's <picture>.
    count = FRAMES if preview else GROUP
    data = bytearray(count * 8)
    offsets = {}
    for i in range(first, first + count):
        if i == 0 or (preview and i not in PREVIEW):
            continue
        path = folder / f"f{i + 1:03}.webp"
        if preview:
            frame = subprocess.check_output([
                "cwebp", "-quiet", "-resize", "0", "486", "-q", "72", path, "-o", "-"
            ])
        else:
            frame = path.read_bytes()
        if frame not in offsets:
            offsets[frame] = len(data)
            data.extend(frame)
        struct.pack_into("<II", data, (i - first) * 8, offsets[frame], len(frame))
    return data


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true")
    args = parser.parse_args()
    for folder in (ROOT / "wide", ROOT / "port"):
        for first in range(0, FRAMES, GROUP):
            save(folder / f"part-{first // GROUP}.bin", pack(folder, first), args.check)
        save(folder / "preview.bin", pack(folder, 0, preview=True), args.check)
    print("Verified hero bundles" if args.check else "Built hero bundles")


def save(path, data, check):
    if not check:
        path.write_bytes(data)
    elif not path.exists() or path.read_bytes() != data:
        raise SystemExit(f"Outdated or missing hero bundle {path}")


if __name__ == "__main__":
    main()
