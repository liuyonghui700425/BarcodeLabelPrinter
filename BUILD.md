# Building and testing

Barcode Label Printer has no front-end build step: `index.html` and `src/` are
loaded directly. Node.js is used only for tests, and Python is used for the
optional desktop launcher and Windows packaging.

The v1.0.0 Windows release was built on Windows 11 x64 with CPython 3.14.6 x64,
PyInstaller 6.22.3 and Node.js 26.15.1. Node.js 22 or newer is sufficient for the
test suite. The packaged application has no Python or Node.js runtime
requirement on the destination computer.

## Run from source

For the browser application, serve the repository root over HTTP (ES modules do
not load from `file://`):

```powershell
python -m http.server 8080 --bind 127.0.0.1
# open http://127.0.0.1:8080/?lang=en
```

Or start it as a desktop app using an installed Edge/Chrome:

```powershell
python desktop/launcher.py
```

The launcher stores its browser profile and log in
`%LOCALAPPDATA%\BarcodeLabelPrinter`. For isolated manual testing these
environment variables are available:

| Variable | Purpose |
| --- | --- |
| `BLP_DATA_DIR` | Use a different folder for the profile, `server.json` and `app.log` |
| `BLP_PORT` | First localhost port to try (default 47821) |
| `BLP_BROWSER` | Explicit path to Edge/Chrome (also `EDGE_PATH`/`CHROME_PATH` for the E2E script) |
| `BLP_HEADLESS=1` | Automation only: start Edge headless instead of showing the app window |
| `BLP_DEBUG=1` | Enable request-level debug lines in `app.log` |

## Test suite

```powershell
npm ci
npm test
```

`npm test` runs 46 Node unit tests covering the Code 128 encoder and checksums,
layout/pagination formulas, markup/escaping, print CSS, store and i18n
completeness. The optional independent decoder check needs Pillow and
zxing-cpp, plus `node` on PATH (or the `NODE` environment variable):

```powershell
python -m pip install pillow zxing-cpp
python tests/test_barcode_decode.py
```

### Browser end-to-end test

The E2E suite drives a real installed Microsoft Edge or Google Chrome through
`playwright-core`. No browser download is needed. Set
`PLAYWRIGHT_BROWSER_PATH` if the browser is not in a standard location.

```powershell
npm run test:e2e
npm run test:e2e -- --screenshots docs/screenshots
```

It verifies direct entry, validation, row editing, deletion, real Excel parsing
and import, per-paper limits, every preview slider, A4 zoom, overflow warning,
settings sync, the hidden-iframe print hand-off, language switching, autosave,
restore and clearing. It also writes:

- `tests/artifacts/print-a4.pdf` — rendered from the exact HTML passed to the
  print dialog by the browser test;
- `tests/artifacts/print-a4.html` — a copy of that self-contained document.

The real print artifact is produced through headless Edge's PDF engine, not
through a screenshot. Review it on the target printer before production use.

### Fixtures

```powershell
python tests/make_fixtures.py
```

Requires `openpyxl`. This regenerates `BarcodeLabelPrinter-demo.xlsx` and
`tests/fixtures/edge-cases.xlsx` from invented hardware data. It also includes
zero-padded numeric cells, blank headers and invalid non-ASCII values for the
import tests.

## Build the portable Windows release

```powershell
python -m pip install -r requirements.txt
.\build.ps1
```

The script runs PyInstaller in one-directory, windowed mode and then calls
`packaging/package_release.py`. Outputs:

```text
dist/
  v1.0.0/
    BarcodeLabelPrinter/
      BarcodeLabelPrinter.exe
      _internal/...
  BarcodeLabelPrinter-1.0.0-windows-x64.zip
  SHA256SUMS.txt
```

The ZIP contains a `BarcodeLabelPrinter/` folder with the executable, runtime,
three README files with their language-button and screenshot assets, demo
workbook, license and notices. No installer is used. Build artifacts, test
artifacts and `node_modules` are ignored by Git.

`packaging/make_icon.py` regenerates the icon with Pillow;
`packaging/version.txt` supplies Windows file version metadata. The build is
unsigned; the project does not include a code-signing certificate.

## GitHub Pages

GitHub Pages publishes the repository's `docs/` directory. Its root `index.html`
is the standalone project homepage with instant Chinese / English / German
switching (`docs/site.css`, `docs/site.js`). The browser app is published under
`docs/app/` and is reached at `https://liuyonghui700425.github.io/BarcodeLabelPrinter/app/`.

After changing the root application, refresh the published copy before pushing:

```powershell
python packaging/sync_pages_app.py
```

The script copies `index.html` and `src/` into `docs/app/`. `docs/.nojekyll`
keeps the publishing root static. The desktop launcher and Windows package
continue to use the root `index.html` and `src/` directly.

## Windows launcher notes

The launcher is intentionally small and uses only the Python standard library.
It binds its static server to `127.0.0.1`, serves only the bundled files, and
tracks anonymous per-window presence pings so it can stop after the last app
window closes. A second launch reuses the running server and opens another app
window.

Newer Edge builds enable an AppContainer renderer layer. When Edge is started
from a PyInstaller executable, the low-privilege token for that layer can fail
with `SBOX_ERROR_CANNOT_CREATE_LOWBOX_TOKEN`, leaving no renderer. The launcher
therefore passes `--disable-features=RendererAppContainer`. This removes only
that optional Edge layer; the normal Chromium renderer sandbox stays on. The
project does not use `--no-sandbox`.

The launcher reads the Windows work area and chooses a window size that fits
above the taskbar on the current display scaling. This avoids the bottom of the
print preview (caption-size slider and action buttons) being hidden on laptops.

## Source map

| Path | Responsibility |
| --- | --- |
| `src/code128.js` | Code 128B symbol table, checksum, bar positions, inline SVG |
| `src/layout.js` | Paper definitions, setting limits, grid/pagination and validation |
| `src/markup.js` | Label/page/preview-frame HTML, print CSS and print document builder |
| `src/printing.js` | Same-origin hidden iframe print hand-off |
| `src/excel.js` | Lazy local SheetJS loader, file validation and workbook-to-sheets conversion |
| `src/store.js` | Defensive local draft and language persistence |
| `src/i18n.js` | zh/en/de messages, interpolation and DOM translation helper |
| `src/icons.js` | Inline SVG interface icons |
| `src/app.js` | State, DOM events, preview interaction and print workflow |
| `src/styles.css` | Application and preview styling, responsive rules |
| `desktop/launcher.py` | Portable Windows local server, browser launch and lifecycle |
| `packaging/` | Icon generator, Windows version metadata and release ZIP builder |
| `tests/` | Node unit tests, browser E2E, optional decode verification, fixtures |
