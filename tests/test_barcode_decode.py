"""Optional independent decode test for the JavaScript Code 128 encoder.

The Node test-suite checks symbol values against known vectors. This script takes
the encoder's actual bar positions, rasterises them with Pillow and asks the
independent zxing-cpp decoder to read them back.

Run from the repository root:
    python tests/test_barcode_decode.py

Requires ``pillow`` and ``zxing-cpp`` (or PYTHONPATH pointing at them) plus a
``node`` executable on PATH (or the NODE environment variable). The script exits
successfully with a SKIPPED message when those optional tools are unavailable.
"""

from __future__ import annotations

import json
import os
import shutil
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent

SAMPLES = [
    "HELLO",
    "123456",
    "!~",
    "HW-1001-001",
    'A&B<"\'',
    "A B",
    "0000000123",
    "Code128B",
]


def skip(reason: str) -> None:
    print(f"SKIPPED: {reason}")
    raise SystemExit(0)


try:
    import zxingcpp
    from PIL import Image, ImageDraw
except ImportError as error:
    skip(f"optional decoder dependencies are not installed ({error})")


node = os.environ.get("NODE") or shutil.which("node")
if not node:
    skip("node was not found on PATH or in the NODE environment variable")


def encode_with_app(samples: list[str]) -> list[dict]:
    script = r"""
import fs from 'node:fs';
import { encodeCode128B } from './src/code128.js';
const samples = JSON.parse(fs.readFileSync(0, 'utf8'));
console.log(JSON.stringify(samples.map((value) => ({ value, ...encodeCode128B(value) }))));
"""
    result = subprocess.run(
        [node, "--input-type=module", "-e", script],
        cwd=ROOT,
        input=json.dumps(samples),
        capture_output=True,
        text=True,
        encoding="utf-8",
        check=False,
    )
    if result.returncode:
        raise SystemExit(f"Node encoder failed:\n{result.stderr}")
    return json.loads(result.stdout)


def rasterise(encoded: dict) -> Image.Image:
    quiet_modules = 10
    module_pixels = 3
    bar_height = 100
    padding_y = 20
    width = (encoded["totalModules"] + quiet_modules * 2) * module_pixels
    height = bar_height + padding_y * 2
    image = Image.new("L", (width, height), 255)
    draw = ImageDraw.Draw(image)
    for bar in encoded["bars"]:
        left = (quiet_modules + bar["x"]) * module_pixels
        right = left + bar["width"] * module_pixels - 1
        draw.rectangle([left, padding_y, right, padding_y + bar_height - 1], fill=0)
    return image


def main() -> int:
    encoded_samples = encode_with_app(SAMPLES)
    for encoded in encoded_samples:
        image = rasterise(encoded)
        decoded = zxingcpp.read_barcode(
            image,
            formats=zxingcpp.BarcodeFormat.Code128,
            try_rotate=False,
            try_invert=False,
        )
        if decoded is None or not decoded.valid:
            print(f"FAIL: decoder found no barcode for {encoded['value']!r}")
            return 1
        if decoded.text != encoded["value"]:
            print(f"FAIL: {encoded['value']!r} decoded as {decoded.text!r}")
            return 1
        if decoded.format != zxingcpp.BarcodeFormat.Code128:
            print(f"FAIL: unexpected symbology {decoded.format!r}")
            return 1
        print(f"OK: {encoded['value']!r} -> {decoded.text!r} ({decoded.format})")
    print(f"All {len(encoded_samples)} symbols were decoded independently by zxing-cpp.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
