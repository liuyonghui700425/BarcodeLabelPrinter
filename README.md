# Barcode Label Printer

<p align="center">
  <a href="README.zh-CN.md"><img src="docs/lang/zh.svg" alt="简体中文" height="32"></a>
  <a href="README.md"><img src="docs/lang/en-active.svg" alt="English" height="32"></a>
  <a href="README.de.md"><img src="docs/lang/de.svg" alt="Deutsch" height="32"></a>
</p>

**Green, no-install, offline Code 128 label printing for the warehouse floor.**

[Windows download](https://github.com/liuyonghui700425/BarcodeLabelPrinter/releases/latest) · [Try in the browser](https://liuyonghui700425.github.io/BarcodeLabelPrinter/app/?lang=en) · v1.0.0

![Barcode Label Printer main window](docs/screenshots/app-en.png)

Barcode Label Printer is the barcode-printing module from the author's hardware
management program, separated from that system and rewritten as an independent
application. It is **green, no-install software**: extract the ZIP and run it.
No installer, administrator rights, management-system login, database, Python or
Node.js installation, or internet connection is needed. Scan or type a list,
import an Excel column, check the adjustable preview, and print.

## Download and run

**Windows 10/11 x64 · green portable ZIP · no installation · no Python or Node.js needed**

1. Download
   [BarcodeLabelPrinter-1.0.0-windows-x64.zip](https://github.com/liuyonghui700425/BarcodeLabelPrinter/releases/download/v1.0.0/BarcodeLabelPrinter-1.0.0-windows-x64.zip)
   and
   [SHA256SUMS.txt](https://github.com/liuyonghui700425/BarcodeLabelPrinter/releases/download/v1.0.0/SHA256SUMS.txt).
2. Extract the **whole** ZIP and run `BarcodeLabelPrinter.exe` from the
   `BarcodeLabelPrinter` folder. Keep `_internal` beside the executable.
3. The app opens in its own Microsoft Edge or Google Chrome window. Windows 10
   and 11 include Edge by default. No browser add-in is required.

In PowerShell, verify the download before running:

```powershell
Get-FileHash .\BarcodeLabelPrinter-1.0.0-windows-x64.zip -Algorithm SHA256
Get-Content .\SHA256SUMS.txt
```

The build is unsigned, so Windows SmartScreen may say “unknown publisher”.
Only download it from this repository's Releases page and compare the hash.

The same web application is also available at
[liuyonghui700425.github.io/BarcodeLabelPrinter/app/](https://liuyonghui700425.github.io/BarcodeLabelPrinter/app/?lang=en).
It runs entirely in the browser; the Excel demo on that page never uploads your
workbook anywhere.

## What it does

- **Direct scan or type.** One barcode per line. `Enter` adds the batch,
  `Shift+Enter` inserts a line break. Each value can print **1–999** copies.
- **Excel import.** Choose `.xlsx`, `.xlsm` or `.xls`, pick a worksheet and the
  barcode column, preview how many values are importable, then add them with
  quantity 1 each. **Formatted numeric cells keep leading zeros.**
- **Code 128B.** Standard check symbol and stretchable inline SVG bars, with a
  caption under each symbol. Supports printable ASCII 32–126.
- **Four paper presets.** 4×6 in and 4×8 in thermal label stock, plus A4 portrait
  and A4 landscape. Configure barcode width, height, horizontal/vertical gap,
  page margin, caption size and border; the live totals show labels, pages and
  labels per page.
- **Adjustable print preview.** Horizontal offset, barcode width, vertical
  offset, barcode height and caption size each have a live slider with a wider
  teal value-fill track. Millimetre rulers, 5 mm ticks, a header drag hint and
  paper selector (4×6, 4×8, A4 portrait/landscape) make calibration direct.
  A4 has fit/100% zoom, an overflow warning appears when content leaves the
  printable area, and a WYSIWYG guide below the print list explains what the
  preview sliders control. Reset restores the opening dimensions and offsets;
  adjusted sizes are written back to the print settings.
- **Real system printing.** Print builds a self-contained document with exact
  `@page` size and margin rules, then opens the browser's normal print dialog
  from a hidden iframe. The application chrome and preview rulers are never
  printed.
- **Stays local.** Draft list and settings autosave in this browser only. No
  account, telemetry, upload, database or external font/CDN request. Interface
  languages: 简体中文, English, Deutsch, with three always-visible buttons in
  the header.

### Excel import

![Excel import with the demo workbook](docs/screenshots/excel-en.png)

The bundled [BarcodeLabelPrinter-demo.xlsx](BarcodeLabelPrinter-demo.xlsx) has
12 fictional hardware labels and a second sheet of zero-padded numbers. Excel
reading is capped at 25 MB per file and 10,000 data rows per worksheet; values
that cannot be represented in Code 128B are skipped with a count.

### Preview and print

![Adjustable A4 print preview](docs/screenshots/preview-en.png)

The preview is also the calibration surface: nudge labels to compensate for
printer feed, make bars taller or shorter, or change their caption size while
watching the millimetre rulers. [docs/sample-a4.pdf](docs/sample-a4.pdf) is an
actual two-page A4 PDF rendered from the exact HTML the app hands to the print
dialog.

## Print checklist

1. Add or import values and check the live **Labels / Pages / Per page** stats.
2. Select the paper that matches the stock loaded in the printer.
3. Open **Preview & print**, adjust if needed, then press **Print**.
4. In the system print dialog choose the matching paper size — for example
   `4×6 in` or `A4` — set scale to **100%** (not “fit to page”), and turn
   **headers and footers off**. A 4×8 in roll is selected as `4×8 in`.
5. Print a single test label and scan it with the scanner and software used on
   the floor. Printer feed and minimum margins vary; use the preview offsets or
   a larger page margin when needed. Page numbers are printed in the bottom-right
   corner of each page, as in the original module.

Always validate on the real printer, label stock and scanner before a
production run.

## Limits and compatibility

| Item | Limit / behaviour |
| --- | --- |
| Barcode symbology | Code 128B only, with standard modulo-103 check symbol |
| Characters | Printable ASCII 32–126; Chinese, umlauts, emoji and control characters are rejected with a clear message |
| Leading/trailing spaces | Trimmed when a value is added or edited, matching the original module |
| Quantity per value | Integer 1–999 |
| Excel | `.xlsx`, `.xlsm`, `.xls`; up to 25 MB; first 10,000 data rows per sheet |
| Single preview/print run | Up to 20,000 labels; split larger jobs into batches |
| Paper geometry | 4×6 and 4×8 use nominal 102×152 / 102×203 mm preview boxes; `@page` uses `4in 6in` / `4in 8in` to match label-printer drivers; A4 is 210×297 mm and 297×210 mm |
| Draft | Stored in browser local storage for the current app origin/profile |
| Browser runtime | Built and tested with Microsoft Edge 159 on Windows 11 x64; Google Chrome is also supported as a Chromium browser |

## Differences from the embedded module

The original module shipped inside a larger Python web server, used a server
endpoint to inspect Excel with openpyxl, and depended on the management system's
login and page shell. This rewrite keeps the familiar workflow, Code 128B
encoding and layout formulas, but:

- is one self-contained static app with no database, account, backend API or
  management-system files;
- reads Excel locally in the browser with vendored SheetJS, adds `.xls`, keeps
  formatted numeric text (such as zero-padded article numbers) and shows a
  preview before importing;
- rebuilds the interface with trilingual labels, keyboard tabs, inline row
  validation and responsive layout;
- autosaves a draft, guards oversized single runs and adds a portable Windows
  launcher that closes its local server when the last app window closes;
- adds automated unit tests, a real-Edge end-to-end suite, an independent
  zxing-cpp decode check and a rendered PDF print artifact.

## Privacy and local data

Barcodes, quantities, settings and workbook contents stay in the browser on
this computer. Nothing is uploaded. The portable launcher's localhost server
serves only the static app files and receives anonymous per-window presence
pings — never barcode data. Its dedicated profile and log live in
`%LOCALAPPDATA%\BarcodeLabelPrinter`; deleting that folder (after closing the
app) clears the saved draft and settings. See [PRIVACY.md](PRIVACY.md).

## Development

```powershell
npm ci
npm test
npm run test:e2e
python desktop/launcher.py
```

Requires Node.js 22+ for tests and Python 3.12+ (built with 3.14.6) for the
launcher. The E2E suite drives an installed Edge or Chrome via `playwright-core`.
See [BUILD.md](BUILD.md) for fixtures, the optional zxing decoder check, the
Windows ZIP build (`build.ps1`) and the launcher design notes.

```
index.html                  static app shell
src/                        browser modules + vendored SheetJS
desktop/launcher.py         portable Windows localhost launcher
packaging/                  icon, version metadata, release ZIP builder
tests/                      Node unit tests, browser E2E, fixtures
docs/                       screenshots, icon, sample A4 PDF
build.ps1                   PyInstaller build
```

All 46 Node unit tests pass, as do the real-Edge E2E checks and the independent
decode of 8 generated symbols with zxing-cpp.

## License

Barcode Label Printer 1.0.0 is open source under the [MIT License](LICENSE.md).
Copyright © 2026 Liu Yonghui. You may use, copy, modify, merge, publish,
distribute, sublicense and sell copies, including commercially, provided the
copyright and permission notice are retained. The software is provided “as is”,
without warranty. Third-party components remain under their own licenses — see
[THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md). The in-app **About** dialog
(footer → About) carries the same copyright, MIT and portable-use notes.
