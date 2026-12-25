"""Assemble the portable Windows ZIP and its SHA-256 file from a PyInstaller build."""

from __future__ import annotations

import hashlib
import re
import shutil
import sys
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def main() -> int:
    text = (ROOT / "src" / "version.js").read_text(encoding="utf-8")
    version = re.search(r'APP_VERSION\s*=\s*"([^"]+)"', text).group(1)
    built = ROOT / "dist" / f"v{version}" / "BarcodeLabelPrinter"
    exe = built / "BarcodeLabelPrinter.exe"
    if not exe.is_file():
        print(f"Build not found: {exe}. Run build.ps1 first.", file=sys.stderr)
        return 1

    release_root = ROOT / "dist" / "release"
    staging = release_root / "BarcodeLabelPrinter"
    if staging.exists():
        shutil.rmtree(staging)
    staging.parent.mkdir(parents=True, exist_ok=True)
    shutil.copytree(built, staging)
    for name in [
        "README.md",
        "README.zh-CN.md",
        "README.de.md",
        "RELEASE_NOTES.md",
        "BUILD.md",
        "LICENSE.md",
        "THIRD_PARTY_NOTICES.md",
        "PRIVACY.md",
        "CHANGELOG.md",
    ]:
        source = ROOT / name
        if source.is_file():
            shutil.copy2(source, staging / name)
    licenses = ROOT / "licenses"
    if licenses.is_dir():
        shutil.copytree(licenses, staging / "licenses")
    docs_source = ROOT / "docs"
    docs_target = staging / "docs"
    docs_target.mkdir(exist_ok=True)
    for folder in ("screenshots", "lang"):
        shutil.copytree(docs_source / folder, docs_target / folder)
    for name in ("sample-a4.pdf", "icon.png"):
        shutil.copy2(docs_source / name, docs_target / name)
    shutil.copy2(ROOT / "BarcodeLabelPrinter-demo.xlsx", staging / "BarcodeLabelPrinter-demo.xlsx")
    (staging / "VERSION.txt").write_text(
        f"Barcode Label Printer {version}\nWindows x64 green portable build - no installation required\n",
        encoding="utf-8",
    )

    asset_name = f"BarcodeLabelPrinter-{version}-windows-x64.zip"
    asset = ROOT / "dist" / asset_name
    if asset.exists():
        asset.unlink()
    with zipfile.ZipFile(asset, "w", compression=zipfile.ZIP_DEFLATED, compresslevel=9) as archive:
        for file in sorted(staging.rglob("*")):
            if file.is_file():
                archive.write(file, Path("BarcodeLabelPrinter") / file.relative_to(staging))
    digest = hashlib.sha256(asset.read_bytes()).hexdigest()
    sums = ROOT / "dist" / "SHA256SUMS.txt"
    sums.write_text(f"{digest} *{asset_name}\n", encoding="utf-8")
    print(f"Release asset : {asset}")
    print(f"Size          : {asset.stat().st_size:,} bytes")
    print(f"SHA-256       : {digest}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
