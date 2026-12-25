# Privacy

Barcode Label Printer is built to work without an internet connection.

- Barcode values, quantities, print settings and imported workbook contents are
  processed in the browser on the local computer. They are not sent to the
  author or to any analytics, advertising or cloud service.
- Excel files are parsed locally by the bundled SheetJS library. There is no
  upload endpoint and no backend database.
- A working draft (print list and settings) is saved in this browser's local
  storage. The interface language is saved separately. Clearing the browser's
  site data for the app, or deleting the app's data folder, removes the draft.
- The Windows portable launcher runs a small static web server bound only to
  `127.0.0.1`. It serves the application files and handles short anonymous
  "window is open" pings used to stop the server when the last app window
  closes. Those pings contain only a random per-window ID; no barcode data is
  sent to the local server.
- The launcher keeps its browser profile and a small diagnostic log under
  `%LOCALAPPDATA%\BarcodeLabelPrinter`. Nothing is written to the registry.
- The optional GitHub Pages copy is served by GitHub like any other static
  website. GitHub may keep standard web-server access logs under its own
  privacy statement. The application code itself makes no external requests.

本程序不包含账号系统、遥测、广告或云端上传。条码内容、打印设置与 Excel
数据只在本机浏览器中处理；桌面版本地服务器仅提供静态页面，并接收不含条码
内容的匿名窗口在线信号。草稿保存在本机浏览器配置中。删除程序数据文件夹
`%LOCALAPPDATA%\BarcodeLabelPrinter`（请先退出程序）即可清除草稿与设置。
