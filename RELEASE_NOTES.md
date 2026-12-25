# Barcode Label Printer v1.0.0 · Windows x64

**绿色免安装、独立离线的 Code 128 条码标签打印工具 · Green, no-install, standalone offline label printing**

This is the first independent release of the barcode-printing module rewritten from the author's hardware management program. It is **green, no-install software**: download the ZIP, extract it and run. No installer, administrator rights, login, database, server API, Python installation or internet connection is needed.

## Download

- [BarcodeLabelPrinter-1.0.0-windows-x64.zip](https://github.com/liuyonghui700425/BarcodeLabelPrinter/releases/download/v1.0.0/BarcodeLabelPrinter-1.0.0-windows-x64.zip)
- [SHA256SUMS.txt](https://github.com/liuyonghui700425/BarcodeLabelPrinter/releases/download/v1.0.0/SHA256SUMS.txt)

Extract the **whole** ZIP, keep `_internal` beside `BarcodeLabelPrinter.exe`, and run the exe. Windows 10/11 x64 and an installed Microsoft Edge or Google Chrome are required; Edge ships with Windows. No installation or administrator rights are needed.

## Highlights / 更新内容

- Direct scan/type input, quantities 1–999 per value, inline editing and validation.
- Local Excel import for `.xlsx`, `.xlsm`, `.xls`; worksheet/column preview, 10,000-row and 25 MB limits, leading zeros preserved.
- Standard Code 128B encoding, independently decoded with zxing-cpp.
- 4×6 and 4×8 inch label rolls plus A4 portrait/landscape.
- Interface remade in the WarehouseFinder warehouse-utility style: navy header, pale blue-grey workspace, white bordered panels, teal primary actions and underlined tabs; matching navy/cyan icon.
- Live adjustable preview: horizontal/vertical offset, width, height and caption size sliders; millimetre rulers; A4 fit/100% zoom; overflow warning; reset.
- Self-contained print document with exact `@page` sizes; printed output excludes application chrome and preview rulers.
- Always-visible 中文 / English / Deutsch buttons, local draft autosave, no telemetry or uploads.
- Print preview sliders share one consistent 4 px track thickness; the app window fits above the taskbar so the caption-size slider and Print button stay visible.
- Easier-to-use preview controls: wider 8 px tracks, a larger thumb, teal value-fill, finer 5 mm ruler ticks, readable end labels and a header hint explaining that dragging the sliders adjusts the barcode.
- Preview header paper selector (4×6, 4×8, A4 portrait/landscape) reopens the preview on the new stock immediately; vertical thumbs are centred on their rails and the teal fill follows each drag.
- Red row delete icons and a clear WYSIWYG guide below the print list on the right: after Preview & print, adjust left/right and up/down position, width, height and text size; the preview is what prints.
- In-app About dialog with © 2026 Liu Yonghui copyright, green portable-use notes, licence, third-party and printing-disclaimer information. README pages offer 简体中文 / English / Deutsch buttons and German documentation is included.
- GitHub Pages project homepage is fully trilingual: 简体中文 / English / Deutsch switch the complete page instantly, remember the choice and open the online app in that language. The browser application lives at `/app/`.
- Portable Windows launcher with a dedicated browser profile, localhost-only static server and automatic exit when the last window closes.

## Quick start / 快速开始

1. Run `BarcodeLabelPrinter.exe`.
2. Type or scan one barcode per line and press `Enter`, or use **Excel import** and choose a column.
3. Choose the paper and open **Preview & print** to fine-tune position and size.
4. In the system print dialog select the same physical paper (for example `4×6 in` or `A4`), set scale to **100%**, and turn headers and footers off.
5. Test one label with the real printer, label stock and scanner before production.

`BarcodeLabelPrinter-demo.xlsx` in the ZIP is fictional demo data. The 25 MB Excel cap, 10,000 rows per sheet and 20,000 labels per run are documented in the included READMEs.

## Verification and notes

- The build is unsigned. Windows SmartScreen may warn about an unknown publisher; verify the SHA-256 from `SHA256SUMS.txt`.
- Tested on Windows 11 x64 with Microsoft Edge 159 (headless real-browser E2E, including the actual print HTML rendered to PDF). 46 Node unit tests and 8 independent zxing-cpp decodes pass.
- The launcher disables only Edge's optional `RendererAppContainer` layer for compatibility with PyInstaller; Chromium's normal renderer sandbox stays enabled. It never uses `--no-sandbox`.
- Public source, issues and documentation: https://github.com/liuyonghui700425/BarcodeLabelPrinter
- Browser version: https://liuyonghui700425.github.io/BarcodeLabelPrinter/app/
- Open source under the MIT License, © 2026 Liu Yonghui. Third-party notices are included.

完整中文说明、打印注意事项和限制见压缩包内的 `README.zh-CN.md`，或访问仓库主页。
