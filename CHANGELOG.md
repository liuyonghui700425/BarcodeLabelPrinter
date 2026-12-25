# Changelog

## 1.0.0 — 2026-12-25

First independent release, rewritten from the barcode-printing module embedded
in the author's hardware management system.

### Added

- Standalone offline web application with no login, database or backend API.
- China-first trilingual interface: 简体中文, English and Deutsch, with three
  always-visible language buttons and a persisted preference.
- Direct scan/type entry, per-value quantities from 1 to 999, inline editing and
  deletion, plus live label/page statistics.
- Local Excel import for `.xlsx`, `.xlsm` and legacy `.xls`: worksheet and
  column selection, preview counts and samples, formatted numeric cells keep
  leading zeros, 10,000-row cap and 25 MB size guard.
- Code 128B encoder using the standard check symbol; independent verification
  with zxing-cpp in addition to Node unit tests.
- 4×6 in, 4×8 in, A4 portrait and A4 landscape layouts with barcode width,
  height, gaps, margin, caption size and border settings.
- Modal print preview with horizontal/vertical offsets, width, height and
  caption size sliders; millimetre rulers; A4 fit/100% zoom; overflow warning;
  reset; and two-way synchronisation with the print settings.
- Horizontal and vertical preview sliders now share the same 4 px track
  thickness; the vertical thumb stays centred on its track.
- Preview sliders doubled to an 8 px track with a 20 px draggable thumb and a
  teal filled-from-minimum portion, so the current value is visible at a glance.
  Rulers gained 5 mm minor ticks, teal 10 mm major ticks, darker aligned labels
  and compact `mm` badges. The preview header now tells users to drag the
  sliders to adjust position, size and caption text.
- The preview header can now switch paper stock (4×6, 4×8, A4 portrait or
  landscape) without closing the dialog; the preview, zoom, limits and settings
  form update together. Vertical thumb positions now centre on their 8 px rails
  and the teal fill tracks both vertical sliders live as they are dragged.
- Row trash buttons are red for clearer delete affordance. A three-language
  “What you see is what you print” tip below the print list on the right explains that the
  preview sliders adjust position, width, height and text size before printing.
- Source-mode responses now send `Cache-Control: no-store` for every asset so
  an updated interface is never hidden by a stale browser module.
- In-app **About** dialog (footer link) with © 2026 Liu Yonghui copyright,
  green/no-install explanation, licence summary, third-party notice, printing
  disclaimer and a public GitHub source link, fully translated into all three
  interface languages. Header tagline and help footer now emphasise the
  portable, no-installation edition.
- GitHub project documentation now opens with local SVG **简体中文 / English /
  Deutsch** buttons linking to three matching README files. The Windows ZIP
  includes the German README too; packaging metadata describes the portable,
  no-installation build.
- GitHub Pages now has a standalone project homepage at the site root with
  instant 简体中文 / English / Deutsch switching, browser-language detection,
  remembered choice, localized screenshots, feature and green-software sections,
  download links and direct launch into the app at `/app/`.
- Project licensed under the MIT License, © 2026 Liu Yonghui. In-app About,
  READMEs, release notes and packaged notices now reflect the MIT grant;
  third-party licences remain unchanged.
- Self-contained print document delivered to the browser's print dialog through
  a hidden iframe; page sizes are emitted as CSS `@page` rules.
- Local autosave draft, restored on the next visit, with a clear-list action.
- Portable Windows x64 launcher that opens a dedicated Edge/Chrome app window,
  runs only on `127.0.0.1`, hands the browser a cleaned environment, and exits
  when the last app window closes.
- The launcher fits its app window inside the available Windows work area above
  the taskbar, keeping the preview footer, caption-size slider and Print button
  visible on scaled laptop displays as well as large monitors.
- Application icon, demo workbook, screenshots, sample printed PDF, build
  script and release packager.

### Improved over the embedded module

- Interface recoloured in the author's WarehouseFinder warehouse-utility style:
  deep navy `#153950` chrome, pale blue-grey `#f2f6f9` workspace, white
  `#d6e2eb` bordered panels, teal `#087e9e` primary actions, underlined tabs,
  compact 4–8 px corners and a matching navy/cyan application icon and favicon.
  The former green/lime gradient theme has been removed.
- Excel parsing moved from a Python server endpoint into the browser; legacy
  `.xls` is also accepted and formatted numbers are no longer flattened.
- Rebuilt interface with accessible labels, keyboard tabs, visible validation
  and clearer error messages.
- Draft recovery, language switching and responsive single-column mode.
- Explicit 20,000-label single-run guard, duplicate/oversize workbook guards,
  and a documented reason for the Chromium `RendererAppContainer` flag.

### Compatibility

- Barcode data is still Code 128B with the same ASCII 32–126 range and trimming
  behaviour as the original module. Page geometry follows the original layout
  formulas (4×6 = 102×152 mm, 4×8 = 102×203 mm, A4). The 20,000-label preview cap
  is new.
