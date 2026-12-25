# 条码标签打印 · Barcode Label Printer

<p align="center">
  <a href="README.zh-CN.md"><img src="docs/lang/zh-active.svg" alt="简体中文" height="32"></a>
  <a href="README.md"><img src="docs/lang/en.svg" alt="English" height="32"></a>
  <a href="README.de.md"><img src="docs/lang/de.svg" alt="Deutsch" height="32"></a>
</p>

**绿色免安装、独立离线的 Code 128 标签打印工具，为仓库现场打造。**

[Windows 下载](https://github.com/liuyonghui700425/BarcodeLabelPrinter/releases/latest) · [在线体验](https://liuyonghui700425.github.io/BarcodeLabelPrinter/app/?lang=zh) · v1.0.0

![条码标签打印主界面](docs/screenshots/app-zh.png)

本程序由原五金件管理程序中的条码打印模块拆分、重写而来。它是**绿色免安装的便携软件**：下载 ZIP、解压整个文件夹即可直接运行，无需安装程序、无需管理员权限，不需要另装 Python、Node.js、数据库，也不需要联网。它不依赖原管理系统的登录、后端接口或页面外壳。直接扫描录入或从 Excel 导入，在可调标尺的预览中确认位置和尺寸，然后调用系统打印。

## 下载与运行

**Windows 10/11 x64 · 绿色便携 ZIP · 免安装 · 无需管理员权限、Python 或 Node.js**

1. 下载 [BarcodeLabelPrinter-1.0.0-windows-x64.zip](https://github.com/liuyonghui700425/BarcodeLabelPrinter/releases/download/v1.0.0/BarcodeLabelPrinter-1.0.0-windows-x64.zip) 和 [SHA256SUMS.txt](https://github.com/liuyonghui700425/BarcodeLabelPrinter/releases/download/v1.0.0/SHA256SUMS.txt)。
2. **把整个 ZIP 解压**，运行 `BarcodeLabelPrinter` 文件夹里的 `BarcodeLabelPrinter.exe`。`_internal` 文件夹必须和 exe 放在一起。
3. 程序会使用本机的 Microsoft Edge 或 Google Chrome 打开独立应用窗口。Windows 10/11 自带 Edge，无需安装浏览器扩展。

可在 PowerShell 中先校验下载文件：

```powershell
Get-FileHash .\BarcodeLabelPrinter-1.0.0-windows-x64.zip -Algorithm SHA256
Get-Content .\SHA256SUMS.txt
```

此构建未做数字签名，Windows SmartScreen 可能提示“未知发布者”。请只从本仓库的 Releases 页面下载并核对 SHA-256。

同一个网页应用也已发布在 [liuyonghui700425.github.io/BarcodeLabelPrinter/app/](https://liuyonghui700425.github.io/BarcodeLabelPrinter/app/?lang=zh)，可以在浏览器中直接试用；即使在线打开，条码和 Excel 内容也只在本机浏览器里处理，不会上传。

## 功能

- **直接输入或扫描**：每行一条。`Enter` 添加到列表，`Shift+Enter` 换行；每个条码可设置 **1–999** 张。
- **Excel 导入**：支持 `.xlsx`、`.xlsm`、`.xls`。选择工作表与条码列，先预览可导入数量，再一键加入，每条默认 1 张。**Excel 里带前导零的数字格式会按显示文本保留。**
- **Code 128B**：带标准校验位，生成可拉伸的内联 SVG 条码和下方说明文字。
- **四种纸张**：4×6 英寸、4×8 英寸标签纸，以及 A4 纵向、A4 横向。可调条码宽度、高度、横向间距、纵向间距、页边距、文字字号和边框；实时显示标签总数、页数、每页最多张数。
- **可调打印预览**：左右位置、条码宽度、上下位置、条码高度、说明文字字号各有一个实时填充滑块；纸张上边和右边带毫米刻度，预览表头会提示拖动滑块，并可直接切换 4×6、4×8、A4 纵向/横向纸张；A4 支持适合窗口 / 实际大小 100% 缩放，内容超出可打印区域时显示警告。右侧“所见即所得”说明会提示这些调节的作用。调整后的宽度、高度、字号会同步回打印设置，“恢复初始值”可复位。
- **系统打印**：点击打印时生成独立的自包含打印文档，用精确的 `@page` 纸张尺寸和边距，通过隐藏 iframe 打开系统打印对话框。界面和预览标尺不会进入打印内容。
- **本地处理**：打印列表草稿和设置自动保存在本机浏览器；无账号、无遥测、无上传、无数据库、无外部字体或 CDN 请求。界面右上角始终显示 **中文 / English / Deutsch** 三个语言按钮，点击即可切换。

### Excel 导入

![Excel 导入演示](docs/screenshots/excel-zh.png)

仓库自带一个虚构的演示工作簿 [BarcodeLabelPrinter-demo.xlsx](BarcodeLabelPrinter-demo.xlsx)：第一张表有 12 条五金件条码，第二张表演示带前导零的数字。单个 Excel 文件上限 25 MB，每张工作表读取前 10,000 行数据；不在 Code 128B 范围内的内容会被跳过并提示数量。

### 预览与打印

![可调 A4 打印预览](docs/screenshots/preview-zh.png)

预览同时也是校准界面：可以根据打印机走纸偏移微调位置，改变条码高度，或在观察毫米刻度的同时调整文字大小。仓库里的 [docs/sample-a4.pdf](docs/sample-a4.pdf) 是浏览器内真实打印文档渲染出的两页 A4 示例 PDF。

## 打印前检查

1. 添加或导入条码，确认底部 **标签 / 页数 / 每页** 数字正确。
2. 选择与打印机中标签纸一致的纸张。
3. 打开 **预览并打印**，按需微调，再点击 **打印**。
4. 在系统打印对话框中选择相同纸张（例如 `4×6 in` 或 `A4`），缩放设为 **100%**（不要选“适合页面”），关闭 **页眉和页脚**。4×8 英寸纸选择 `4×8 in`。
5. 先打印一张，用现场实际的扫描枪和软件扫码确认。不同打印机的最小边距和走纸位置不同，可调预览偏移或增大页边距。与原始程序一致，每页右下角会打印页码。

正式批量打印前，请务必在实际打印机、标签纸和扫描设备上验证。

## 限制与兼容性

| 项目 | 限制 / 行为 |
| --- | --- |
| 码制 | 仅 Code 128B，使用标准模 103 校验位 |
| 字符 | 可打印 ASCII 32–126；中文、德文变音字母、Emoji 和控制字符会被拒绝并给出提示 |
| 首尾空格 | 添加或编辑时去掉，与原程序一致 |
| 每条数量 | 1–999 的整数 |
| Excel | `.xlsx`、`.xlsm`、`.xls`；最大 25 MB；每表前 10,000 行数据 |
| 单次预览/打印 | 最多 20,000 张标签，超过请分批 |
| 版面尺寸 | 4×6、4×8 的预览框按 102×152 / 102×203 mm 计算；`@page` 使用 `4in 6in` / `4in 8in` 以匹配标签打印机驱动；A4 为 210×297 mm 与 297×210 mm |
| 草稿 | 存在当前应用来源/浏览器配置的本地存储中 |
| 浏览器 | 已在 Windows 11 x64 + Microsoft Edge 159 上完成真实浏览器测试；Google Chrome 同样受支持 |

## 相比原内置模块的改动

原模块嵌在大型 Python 管理系统中，Excel 由服务器端 openpyxl 解析，依赖原系统的登录与页面外壳。本次重写保留原有工作流程、Code 128B 编码和排版公式，同时：

- 变成完全独立的静态网页应用，不依赖原管理系统的任何文件、账号、数据库或接口；
- 在浏览器内用本地打包的 SheetJS 解析 Excel，增加 `.xls`，保留零填充等格式文本，并在导入前显示统计与示例；
- 重新设计界面，提供三语标签、键盘可操作标签页、行内校验与响应式布局；
- 增加草稿自动保存、单次标签数保护，并提供便携 Windows 启动器：使用独立浏览器配置，关闭最后一个应用窗口后自动停止本地服务；
- 增加 46 项 Node 单元测试、真实 Edge 端到端测试、zxing-cpp 独立扫码校验以及真实打印文档 PDF。

## 隐私与本地数据

条码内容、数量、设置和工作簿数据只在本机浏览器中处理，不会上传。桌面版本地服务器只提供静态文件，并接收不含条码内容的匿名窗口在线信号。程序使用独立的浏览器配置，数据和日志位于 `%LOCALAPPDATA%\BarcodeLabelPrinter`；退出程序后删除该文件夹即可清除草稿和设置。详见 [PRIVACY.md](PRIVACY.md)。

## 开发与构建

```powershell
npm ci
npm test
npm run test:e2e
python desktop/launcher.py
```

测试需要 Node.js 22+；启动器需要 Python 3.12+（以 3.14.6 构建）。端到端测试通过 `playwright-core` 使用本机已安装的 Edge 或 Chrome。测试夹具、可选的 zxing-cpp 独立解码验证、Windows ZIP 构建（`build.ps1`）及启动器原理见 [BUILD.md](BUILD.md)。

```
index.html                  静态应用入口
src/                        浏览器模块与本地打包的 SheetJS
desktop/launcher.py         便携 Windows 本地服务器启动器
packaging/                  图标、版本信息和 Release ZIP 打包脚本
tests/                      Node 单元测试、浏览器端到端测试、夹具
docs/                       截图、图标、A4 示例 PDF
build.ps1                   PyInstaller 构建脚本
```

46 项 Node 单元测试全部通过；真实 Edge 端到端测试全部通过；另用 zxing-cpp 独立解码验证了 8 个生成条码。

## 许可

Barcode Label Printer 1.0.0 以 [MIT License](LICENSE.md) 开源发布，版权归 © 2026 Liu Yonghui 所有。你可以免费使用、复制、修改、合并、发布、分发、再许可或出售本软件的副本，包括用于商业项目；但必须保留版权声明和许可声明。软件按“现状”提供，不附带任何担保。第三方组件适用各自许可，详见 [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)。程序底部“关于本软件”中也提供版权、MIT 许可和绿色免安装说明。
