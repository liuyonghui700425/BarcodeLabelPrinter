# Third-party notices

Barcode Label Printer 1.0.0 bundles or uses the following components. Their
licenses apply in addition to [LICENSE.md](LICENSE.md).

| Component | Version | Role | License | Full text |
| --- | --- | --- | --- | --- |
| SheetJS Community Edition (`xlsx`) | 0.20.3 | Parses Excel workbooks locally in the browser | Apache License 2.0 | [licenses/SheetJS-Apache-2.0.txt](licenses/SheetJS-Apache-2.0.txt), also shipped beside the library in `src/vendor/` |
| Python runtime | 3.14.6 | Runtime embedded in the Windows executable by PyInstaller | Python Software Foundation License Version 2 | [licenses/Python-3.14-LICENSE.txt](licenses/Python-3.14-LICENSE.txt) |
| PyInstaller bootloader and runtime | 6.22.3 | Packages the launcher as a portable Windows application | GPL v2 with the PyInstaller bootloader exception | [licenses/PyInstaller-COPYING.txt](licenses/PyInstaller-COPYING.txt) |
| pywin32 components | 312 | Pulled in by PyInstaller's analysis of Python's optional Windows event-log logging code; not used by the application logic | Python Software Foundation License | [licenses/pywin32-LICENSE.txt](licenses/pywin32-LICENSE.txt) |
| Microsoft Visual C++ runtime files (`VCRUNTIME140*.dll`) | bundled by PyInstaller | Required by the embedded Python runtime | Microsoft Visual C++ redistributable terms | see Microsoft's Visual C++ redistribution documentation |

Barcode Label Printer does **not** bundle Microsoft Edge or Google Chrome. The
Windows launcher starts an already-installed Edge or Chrome in app mode with a
dedicated profile; the browser remains governed by its own license and terms.

## Browser launch note

The Windows launcher passes `--disable-features=RendererAppContainer` when it
starts Edge or Chrome. Newer Edge builds can fail to create the low-privilege
token for that optional AppContainer renderer layer when Edge is started from a
PyInstaller executable (the result is a blank window with no renderer process).
Disabling only `RendererAppContainer` avoids that failure while keeping
Chromium's normal renderer sandbox active. The application does **not** pass
`--no-sandbox` or `--disable-web-security`. See the Microsoft Edge policy
documentation for `RendererAppContainerEnabled` for background.

## Development and test tools (not part of the runtime)

These tools are installed only for development or tests and are not required to
run the portable application:

- **playwright-core 1.66.1** — Apache License 2.0; browser automation for the
  end-to-end test suite. Full text: [licenses/playwright-core-LICENSE.txt](licenses/playwright-core-LICENSE.txt).
- **openpyxl 3.1.5** — MIT License; generates the fictional demo and test workbooks.
- **Pillow 12.2.0** — HPND License; generates the application icon and is used by the optional decode test.
- **zxing-cpp 3.2.2** — Apache License 2.0; optional independent Code 128 decode verification.
- **Node.js** — used to run the unit tests and browser test tooling; not bundled.

Demo data in `BarcodeLabelPrinter-demo.xlsx` and the test fixtures is invented
and contains no customer records.
