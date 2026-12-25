"""Copy the static web app into docs/app for the GitHub Pages deployment root."""

from __future__ import annotations

import shutil
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def main() -> int:
    source = ROOT / "index.html"
    source_modules = ROOT / "src"
    target = ROOT / "docs" / "app"
    if target.exists():
        shutil.rmtree(target)
    target.mkdir(parents=True)
    shutil.copy2(source, target / "index.html")
    shutil.copytree(source_modules, target / "src")
    print(f"Synced index.html and src/ -> {target}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
