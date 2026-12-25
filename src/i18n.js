export const SUPPORTED_LOCALES = Object.freeze(["zh", "en", "de"]);
export const LOCALE_LABELS = Object.freeze({ zh: "简体中文", en: "English", de: "Deutsch" });
export const LOCALE_HTML_LANG = Object.freeze({ zh: "zh-CN", en: "en", de: "de" });

const MESSAGES = {
  zh: {
    "app.title": "条码标签打印",
    "app.tagline": "独立、离线，为仓库打印而设计",
    "app.skip": "跳到主要内容",
    "header.localOnly": "仅在本机处理",
    "header.localOnlyTitle": "条码、Excel 内容和设置都不会上传到网络。",
    "header.help": "使用帮助",
    "header.language": "界面语言",

    "input.title": "添加条码",
    "input.subtitle": "直接扫描输入，或从 Excel 导入一列。",
    "input.tabDirect": "直接输入",
    "input.tabExcel": "Excel 导入",
    "input.textareaLabel": "条码内容，每行一条",
    "input.placeholder": "扫描或输入条码内容…\n每行一条，按 Enter 添加",
    "input.quantity": "每条数量",
    "input.quantityDecrease": "减少每条数量",
    "input.quantityIncrease": "增加每条数量",
    "input.add": "添加到列表",
    "input.directHint": "Enter 添加 · Shift+Enter 换行 · 仅支持 ASCII 32–126",
    "input.invalidBatch": "未添加：有 {count} 条内容含不支持的字符（仅支持 ASCII 32–126）。请修正后再试。",

    "excel.dropTitle": "点击选择或把 Excel 文件拖到这里",
    "excel.dropHint": "支持 .xlsx、.xlsm、.xls · 最大 25 MB",
    "excel.removeFile": "移除文件",
    "excel.worksheet": "工作表",
    "excel.column": "条码所在列",
    "excel.import": "导入所选列",
    "excel.hint": "文件只在此浏览器中解析，不会上传到网络。",
    "excel.loading": "正在读取 Excel…",
    "excel.columnSummary": "共 {total} 个非空值，其中 {valid} 个可导入",
    "excel.columnEmpty": "此列没有可导入的内容",
    "excel.sample": "示例：{samples}",
    "excel.truncated": "工作表超过 10,000 行，仅读取前 10,000 行",
    "excel.imported": "已导入 {count} 条，每条 1 张",
    "excel.importedSkipped": "已导入 {added} 条，跳过 {skipped} 条不支持的内容",
    "excel.errorRead": "无法读取这个 Excel 文件，请确认文件未损坏且格式受支持。",
    "excel.errorType": "请选择 .xlsx、.xlsm 或 .xls 文件。",
    "excel.errorEmpty": "所选文件是空的。",
    "excel.errorLarge": "文件超过 25 MB，请拆分后再导入。",
    "excel.errorNoSheets": "这个工作簿里没有工作表。",

    "settings.title": "打印设置",
    "settings.subtitle": "选择纸张，微调标签的几何尺寸。",
    "settings.reset": "恢复默认",
    "settings.paper": "纸张",
    "settings.width": "条码宽度",
    "settings.height": "条码高度",
    "settings.gapX": "横向间距",
    "settings.gapY": "纵向间距",
    "settings.margin": "页边距",
    "settings.fontSize": "文字字号",
    "settings.border": "打印边框",
    "settings.encodingNote": "Code 128B · ASCII 32–126",
    "tip.title": "所见即所得",
    "tip.body": "点击“预览并打印”后，可在预览窗口中手动调节条码的左右位置、上下位置、宽度、高度和文字大小；预览效果就是实际打印效果，所见即所得。",
    "paper.4x6.name": "4×6 标签",
    "paper.4x6.dim": "102 × 152 mm",
    "paper.4x8.name": "4×8 标签",
    "paper.4x8.dim": "102 × 203 mm",
    "paper.a4.name": "A4 纵向",
    "paper.a4.dim": "210 × 297 mm",
    "paper.a4-landscape.name": "A4 横向",
    "paper.a4-landscape.dim": "297 × 210 mm",

    "list.title": "打印列表",
    "list.summary": "{records} 条记录 · {labels} 个标签",
    "list.summaryEmpty": "等待添加条码",
    "list.clear": "清空列表",
    "list.colIndex": "序号",
    "list.colValue": "条码内容",
    "list.colQty": "数量",
    "list.colActions": "操作",
    "list.delete": "删除",
    "list.deleteAria": "删除第 {index} 行",
    "list.emptyTitle": "列表还是空的",
    "list.emptyText": "在上方输入或扫描条码，也可以从 Excel 导入一列。",
    "list.emptyHint": "直接输入、Excel 导入和逐条数量可以混合使用。",
    "list.invalidValue": "仅支持 ASCII 32–126（Code 128B）",
    "list.emptyValue": "内容不能为空",
    "list.invalidQty": "数量应为 1–999",
    "list.preview": "预览并打印",
    "list.previewHint": "先在预览中调整位置和大小，再发送到打印机。",
    "stats.labels": "标签",
    "stats.pages": "页数",
    "stats.perPage": "每页",

    "toast.added": "已添加 {count} 条，每条 {quantity} 张，共 {labels} 张",
    "toast.noInput": "请输入或扫描至少一个条码",
    "toast.clearDone": "打印列表已清空",
    "toast.settingsReset": "已恢复默认打印设置",
    "toast.draftRestored": "已恢复上次的打印草稿",
    "toast.printFailed": "无法打开打印对话框，请检查浏览器设置后重试。",
    "toast.storageUnavailable": "浏览器禁用了本地存储，草稿将不会自动保存。",
    "confirm.clear": "确定清空整个打印列表吗？",

    "error.EMPTY_LIST": "打印列表为空，请先添加条码。",
    "error.INVALID_BARCODE": "条码“{value}”含有不支持的字符，Code 128B 仅支持 ASCII 32–126。",
    "error.INVALID_QUANTITY": "条码“{value}”的数量必须是 1–999 的整数。",
    "error.TOO_MANY_LABELS": "标签总数 {count} 超过单次上限 {max}，请减少数量后分批打印。",
    "error.UNEXPECTED": "发生了未预期的错误：{message}",
    "common.dismiss": "关闭通知",

    "preview.title": "打印预览",
    "preview.summary": "{labels} 个标签 · {pages} 页 · {columns} 列 × {rows} 行",
    "preview.close": "关闭",
    "preview.zoom": "缩放",
    "preview.zoomFit": "适合窗口",
    "preview.zoomActual": "实际大小 100%",
    "preview.offsetX": "左右位置",
    "preview.width": "条码宽度",
    "preview.offsetY": "上下位置",
    "preview.height": "条码高度",
    "preview.fontSize": "说明文字字号",
    "preview.reset": "恢复初始值",
    "preview.print": "打印",
    "preview.overflow": "部分内容超出可打印区域",
    "preview.overflowConfirm": "部分内容超出可打印区域，仍要打印吗？",
    "preview.pagesAria": "打印预览页面",
    "preview.controlsAria": "调整条码位置和尺寸",
    "preview.dragHint": "拖动滑块可调整位置、尺寸和字号",
    "preview.paperAria": "选择纸张类型",
    "preview.documentTitle": "条码标签",

    "help.title": "使用帮助",
    "help.close": "知道了",
    "help.directTitle": "直接输入",
    "help.directBody": "扫描或输入条码，按 Enter 加入打印列表。Shift+Enter 换行；每个条码可设置 1–999 张。",
    "help.excelTitle": "Excel 导入",
    "help.excelBody": "选择 .xlsx、.xlsm 或 .xls 文件，再指定工作表和条码列。每条记录默认打印 1 张；空单元格和无法编码的内容会被跳过。",
    "help.printTitle": "预览与打印",
    "help.printBody": "选择纸张后打开预览，用滑块调整位置、尺寸和文字大小。在系统打印对话框中选择相同纸张，缩放设为 100%，并关闭页眉和页脚。",
    "help.privacyTitle": "数据与隐私",
    "help.privacyBody": "条码内容和设置只保存在这台电脑的浏览器中，不会上传。清除浏览器站点数据会同时删除草稿。",
    "help.encodingTitle": "编码范围",
    "help.encodingBody": "使用 Code 128B，支持 ASCII 32–126，即英文、数字和常用符号；不支持中文、德文变音字母等非 ASCII 字符。",
    "help.version": "条码标签打印 v{version} · Code 128B · 离线应用",
  },

  en: {
    "app.title": "Barcode Label Printer",
    "app.tagline": "Standalone, offline, built for the warehouse floor",
    "app.skip": "Skip to main content",
    "header.localOnly": "Stays on this device",
    "header.localOnlyTitle": "Barcodes, Excel contents and settings are never uploaded.",
    "header.help": "Help",
    "header.language": "Interface language",

    "input.title": "Add barcodes",
    "input.subtitle": "Scan or type directly, or import one Excel column.",
    "input.tabDirect": "Direct input",
    "input.tabExcel": "Excel import",
    "input.textareaLabel": "Barcode values, one per line",
    "input.placeholder": "Scan or type barcode values…\nOne per line, press Enter to add",
    "input.quantity": "Copies per value",
    "input.quantityDecrease": "Decrease copies per value",
    "input.quantityIncrease": "Increase copies per value",
    "input.add": "Add to list",
    "input.directHint": "Enter adds · Shift+Enter for a new line · ASCII 32–126 only",
    "input.invalidBatch": "Nothing added: {count} value(s) contain unsupported characters (ASCII 32–126 only). Fix them and try again.",

    "excel.dropTitle": "Choose or drop an Excel file here",
    "excel.dropHint": "Supports .xlsx, .xlsm and .xls · up to 25 MB",
    "excel.removeFile": "Remove file",
    "excel.worksheet": "Worksheet",
    "excel.column": "Barcode column",
    "excel.import": "Import selected column",
    "excel.hint": "The file is parsed in this browser only. Nothing is uploaded.",
    "excel.loading": "Reading Excel…",
    "excel.columnSummary": "{total} non-empty value(s), {valid} ready to import",
    "excel.columnEmpty": "No values to import in this column",
    "excel.sample": "e.g. {samples}",
    "excel.truncated": "The sheet has more than 10,000 rows; only the first 10,000 are read",
    "excel.imported": "Imported {count} value(s), 1 label each",
    "excel.importedSkipped": "Imported {added} value(s); skipped {skipped} unsupported value(s)",
    "excel.errorRead": "Could not read this Excel file. Check that it is intact and supported.",
    "excel.errorType": "Choose an .xlsx, .xlsm or .xls file.",
    "excel.errorEmpty": "The selected file is empty.",
    "excel.errorLarge": "The file is larger than 25 MB. Split it and try again.",
    "excel.errorNoSheets": "This workbook contains no worksheets.",

    "settings.title": "Print setup",
    "settings.subtitle": "Choose the paper and fine-tune the label geometry.",
    "settings.reset": "Reset defaults",
    "settings.paper": "Paper",
    "settings.width": "Barcode width",
    "settings.height": "Barcode height",
    "settings.gapX": "Horizontal gap",
    "settings.gapY": "Vertical gap",
    "settings.margin": "Page margin",
    "settings.fontSize": "Text size",
    "settings.border": "Print border",
    "settings.encodingNote": "Code 128B · ASCII 32–126",
    "tip.title": "What you see is what you print",
    "tip.body": "After you click Preview & print, use the sliders in the preview window to adjust the barcode’s left/right and up/down position, width, height and text size. What you see in the preview is what gets printed.",
    "paper.4x6.name": "4×6 labels",
    "paper.4x6.dim": "102 × 152 mm",
    "paper.4x8.name": "4×8 labels",
    "paper.4x8.dim": "102 × 203 mm",
    "paper.a4.name": "A4 portrait",
    "paper.a4.dim": "210 × 297 mm",
    "paper.a4-landscape.name": "A4 landscape",
    "paper.a4-landscape.dim": "297 × 210 mm",

    "list.title": "Print list",
    "list.summary": "{records} records · {labels} labels",
    "list.summaryEmpty": "Waiting for barcodes",
    "list.clear": "Clear list",
    "list.colIndex": "No.",
    "list.colValue": "Barcode value",
    "list.colQty": "Qty",
    "list.colActions": "Actions",
    "list.delete": "Delete",
    "list.deleteAria": "Delete row {index}",
    "list.emptyTitle": "Your list is empty",
    "list.emptyText": "Type or scan barcodes above, or import a column from Excel.",
    "list.emptyHint": "Mix direct input, Excel imports and per-row quantities freely.",
    "list.invalidValue": "Only ASCII 32–126 is supported (Code 128B)",
    "list.emptyValue": "Value cannot be empty",
    "list.invalidQty": "Quantity must be 1–999",
    "list.preview": "Preview & print",
    "list.previewHint": "Adjust position and size in the preview before printing.",
    "stats.labels": "Labels",
    "stats.pages": "Pages",
    "stats.perPage": "Per page",

    "toast.added": "Added {count} value(s) × {quantity} — {labels} label(s)",
    "toast.noInput": "Enter or scan at least one barcode",
    "toast.clearDone": "Print list cleared",
    "toast.settingsReset": "Print settings reset",
    "toast.draftRestored": "Previous print draft restored",
    "toast.printFailed": "Could not open the print dialog. Check your browser settings and try again.",
    "toast.storageUnavailable": "Local storage is disabled, so the draft will not autosave.",
    "confirm.clear": "Clear the entire print list?",

    "error.EMPTY_LIST": "The print list is empty. Add a barcode first.",
    "error.INVALID_BARCODE": "Barcode “{value}” contains unsupported characters. Code 128B supports ASCII 32–126 only.",
    "error.INVALID_QUANTITY": "The quantity for barcode “{value}” must be an integer from 1 to 999.",
    "error.TOO_MANY_LABELS": "{count} labels exceed the single-run limit of {max}. Reduce the quantities and print in batches.",
    "error.UNEXPECTED": "Unexpected error: {message}",
    "common.dismiss": "Dismiss notification",

    "preview.title": "Print preview",
    "preview.summary": "{labels} labels · {pages} pages · {columns} columns × {rows} rows",
    "preview.close": "Close",
    "preview.zoom": "Zoom",
    "preview.zoomFit": "Fit to window",
    "preview.zoomActual": "Actual size 100%",
    "preview.offsetX": "Horizontal offset",
    "preview.width": "Barcode width",
    "preview.offsetY": "Vertical offset",
    "preview.height": "Barcode height",
    "preview.fontSize": "Caption text size",
    "preview.reset": "Reset adjustments",
    "preview.print": "Print",
    "preview.overflow": "Some content is outside the printable area",
    "preview.overflowConfirm": "Some content is outside the printable area. Print anyway?",
    "preview.pagesAria": "Print preview pages",
    "preview.controlsAria": "Adjust barcode position and size",
    "preview.dragHint": "Drag the sliders to adjust position, size and text",
    "preview.paperAria": "Choose a paper type",
    "preview.documentTitle": "Barcode Labels",

    "help.title": "How it works",
    "help.close": "Got it",
    "help.directTitle": "Direct input",
    "help.directBody": "Scan or type a barcode and press Enter to add it to the print list. Shift+Enter starts a new line. Each value can be printed 1–999 times.",
    "help.excelTitle": "Excel import",
    "help.excelBody": "Choose an .xlsx, .xlsm or .xls file, then pick a worksheet and barcode column. Every row prints once by default; empty cells and values that cannot be encoded are skipped.",
    "help.printTitle": "Preview and print",
    "help.printBody": "Choose the paper and open the preview. Use the sliders to adjust position, size and caption text. In the system print dialog select the same paper, use 100% scale and turn off headers and footers.",
    "help.privacyTitle": "Data and privacy",
    "help.privacyBody": "Barcode contents and settings stay in this browser on this computer and are never uploaded. Clearing browser site data also removes the draft.",
    "help.encodingTitle": "Character set",
    "help.encodingBody": "Code 128B supports ASCII 32–126: Latin letters, digits and common punctuation. Chinese characters, German umlauts and other non-ASCII characters are not supported.",
    "help.version": "Barcode Label Printer v{version} · Code 128B · offline application",
  },

  de: {
    "app.title": "Barcode-Etikettendruck",
    "app.tagline": "Eigenständig, offline, für die Lagerhalle gebaut",
    "app.skip": "Zum Hauptinhalt springen",
    "header.localOnly": "Bleibt auf diesem Gerät",
    "header.localOnlyTitle": "Barcodes, Excel-Inhalte und Einstellungen werden niemals hochgeladen.",
    "header.help": "Hilfe",
    "header.language": "Sprache der Oberfläche",

    "input.title": "Barcodes hinzufügen",
    "input.subtitle": "Direkt scannen oder eingeben oder eine Excel-Spalte importieren.",
    "input.tabDirect": "Direkte Eingabe",
    "input.tabExcel": "Excel-Import",
    "input.textareaLabel": "Barcode-Inhalte, einer pro Zeile",
    "input.placeholder": "Barcode-Inhalte scannen oder eingeben…\nEiner pro Zeile, Enter zum Hinzufügen",
    "input.quantity": "Menge pro Wert",
    "input.quantityDecrease": "Menge pro Wert verringern",
    "input.quantityIncrease": "Menge pro Wert erhöhen",
    "input.add": "Zur Liste hinzufügen",
    "input.directHint": "Enter fügt hinzu · Umschalt+Enter für neue Zeile · nur ASCII 32–126",
    "input.invalidBatch": "Nichts hinzugefügt: {count} Wert(e) enthalten nicht unterstützte Zeichen (nur ASCII 32–126). Bitte korrigieren und erneut versuchen.",

    "excel.dropTitle": "Excel-Datei auswählen oder hier ablegen",
    "excel.dropHint": "Unterstützt .xlsx, .xlsm und .xls · bis 25 MB",
    "excel.removeFile": "Datei entfernen",
    "excel.worksheet": "Arbeitsblatt",
    "excel.column": "Barcode-Spalte",
    "excel.import": "Ausgewählte Spalte importieren",
    "excel.hint": "Die Datei wird nur in diesem Browser gelesen. Nichts wird hochgeladen.",
    "excel.loading": "Excel wird gelesen…",
    "excel.columnSummary": "{total} nicht leere Werte, {valid} importierbar",
    "excel.columnEmpty": "Keine importierbaren Werte in dieser Spalte",
    "excel.sample": "Beispiele: {samples}",
    "excel.truncated": "Das Arbeitsblatt hat mehr als 10.000 Zeilen; nur die ersten 10.000 werden gelesen",
    "excel.imported": "{count} Wert(e) importiert, je 1 Etikett",
    "excel.importedSkipped": "{added} Wert(e) importiert; {skipped} nicht unterstützte Werte übersprungen",
    "excel.errorRead": "Diese Excel-Datei konnte nicht gelesen werden. Bitte prüfen, ob sie intakt und unterstützt ist.",
    "excel.errorType": "Bitte eine .xlsx-, .xlsm- oder .xls-Datei auswählen.",
    "excel.errorEmpty": "Die ausgewählte Datei ist leer.",
    "excel.errorLarge": "Die Datei ist größer als 25 MB. Bitte aufteilen und erneut importieren.",
    "excel.errorNoSheets": "Diese Arbeitsmappe enthält keine Arbeitsblätter.",

    "settings.title": "Druckeinstellungen",
    "settings.subtitle": "Papier wählen und die Etikettengeometrie feinjustieren.",
    "settings.reset": "Standard wiederherstellen",
    "settings.paper": "Papier",
    "settings.width": "Barcode-Breite",
    "settings.height": "Barcode-Höhe",
    "settings.gapX": "Horizontaler Abstand",
    "settings.gapY": "Vertikaler Abstand",
    "settings.margin": "Seitenrand",
    "settings.fontSize": "Schriftgröße",
    "settings.border": "Rahmen drucken",
    "settings.encodingNote": "Code 128B · ASCII 32–126",
    "tip.title": "Was Sie sehen, wird gedruckt",
    "tip.body": "Nach einem Klick auf „Vorschau & Druck“ können Sie im Vorschaufenster die horizontale und vertikale Position, Breite, Höhe und Textgröße des Barcodes mit den Reglern anpassen. Die Vorschau entspricht dem Druckergebnis.",
    "paper.4x6.name": "4×6 Etiketten",
    "paper.4x6.dim": "102 × 152 mm",
    "paper.4x8.name": "4×8 Etiketten",
    "paper.4x8.dim": "102 × 203 mm",
    "paper.a4.name": "A4 Hochformat",
    "paper.a4.dim": "210 × 297 mm",
    "paper.a4-landscape.name": "A4 Querformat",
    "paper.a4-landscape.dim": "297 × 210 mm",

    "list.title": "Druckliste",
    "list.summary": "{records} Datensätze · {labels} Etiketten",
    "list.summaryEmpty": "Noch keine Barcodes",
    "list.clear": "Liste leeren",
    "list.colIndex": "Nr.",
    "list.colValue": "Barcode-Inhalt",
    "list.colQty": "Menge",
    "list.colActions": "Aktion",
    "list.delete": "Löschen",
    "list.deleteAria": "Zeile {index} löschen",
    "list.emptyTitle": "Die Liste ist noch leer",
    "list.emptyText": "Barcodes oben eingeben oder scannen oder eine Spalte aus Excel importieren.",
    "list.emptyHint": "Direkte Eingabe, Excel-Import und Mengen pro Zeile lassen sich frei kombinieren.",
    "list.invalidValue": "Nur ASCII 32–126 wird unterstützt (Code 128B)",
    "list.emptyValue": "Wert darf nicht leer sein",
    "list.invalidQty": "Menge muss 1–999 sein",
    "list.preview": "Vorschau & Drucken",
    "list.previewHint": "Position und Größe erst in der Vorschau einstellen, dann drucken.",
    "stats.labels": "Etiketten",
    "stats.pages": "Seiten",
    "stats.perPage": "Pro Seite",

    "toast.added": "{count} Wert(e) × {quantity} hinzugefügt – {labels} Etikett(en)",
    "toast.noInput": "Bitte mindestens einen Barcode eingeben oder scannen",
    "toast.clearDone": "Druckliste geleert",
    "toast.settingsReset": "Druckeinstellungen zurückgesetzt",
    "toast.draftRestored": "Vorheriger Druckentwurf wiederhergestellt",
    "toast.printFailed": "Der Druckdialog konnte nicht geöffnet werden. Bitte die Browsereinstellungen prüfen und erneut versuchen.",
    "toast.storageUnavailable": "Lokaler Speicher ist deaktiviert; der Entwurf wird nicht automatisch gespeichert.",
    "confirm.clear": "Gesamte Druckliste leeren?",

    "error.EMPTY_LIST": "Die Druckliste ist leer. Bitte zuerst einen Barcode hinzufügen.",
    "error.INVALID_BARCODE": "Der Barcode „{value}“ enthält nicht unterstützte Zeichen. Code 128B unterstützt nur ASCII 32–126.",
    "error.INVALID_QUANTITY": "Die Menge für den Barcode „{value}“ muss eine ganze Zahl von 1 bis 999 sein.",
    "error.TOO_MANY_LABELS": "{count} Etiketten überschreiten das Limit von {max} pro Lauf. Bitte Mengen verringern und in Stapeln drucken.",
    "error.UNEXPECTED": "Unerwarteter Fehler: {message}",
    "common.dismiss": "Benachrichtigung schließen",

    "preview.title": "Druckvorschau",
    "preview.summary": "{labels} Etiketten · {pages} Seiten · {columns} Spalten × {rows} Zeilen",
    "preview.close": "Schließen",
    "preview.zoom": "Zoom",
    "preview.zoomFit": "An Fenster anpassen",
    "preview.zoomActual": "Originalgröße 100 %",
    "preview.offsetX": "Horizontal verschieben",
    "preview.width": "Barcodebreite",
    "preview.offsetY": "Vertikal verschieben",
    "preview.height": "Barcodehöhe",
    "preview.fontSize": "Textgröße der Beschriftung",
    "preview.reset": "Anpassungen zurücksetzen",
    "preview.print": "Drucken",
    "preview.overflow": "Einige Inhalte liegen außerhalb des Druckbereichs",
    "preview.overflowConfirm": "Einige Inhalte liegen außerhalb des Druckbereichs. Trotzdem drucken?",
    "preview.pagesAria": "Seiten der Druckvorschau",
    "preview.controlsAria": "Barcode-Position und -Größe anpassen",
    "preview.dragHint": "Regler ziehen, um Position, Größe und Text anzupassen",
    "preview.paperAria": "Papierformat auswählen",
    "preview.documentTitle": "Barcode-Etiketten",

    "help.title": "So funktioniert's",
    "help.close": "Verstanden",
    "help.directTitle": "Direkte Eingabe",
    "help.directBody": "Barcodes scannen oder eingeben und mit Enter zur Druckliste hinzufügen. Umschalt+Enter erzeugt eine neue Zeile. Für jeden Wert sind 1–999 Etiketten möglich.",
    "help.excelTitle": "Excel-Import",
    "help.excelBody": "Eine .xlsx-, .xlsm- oder .xls-Datei auswählen und Arbeitsblatt sowie Barcode-Spalte bestimmen. Jede Zeile wird einmal gedruckt; leere Zellen und nicht codierbare Werte werden übersprungen.",
    "help.printTitle": "Vorschau und Druck",
    "help.printBody": "Papier wählen und die Vorschau öffnen. Position, Größe und Textgröße mit den Reglern einstellen. Im Druckdialog dasselbe Papier wählen, Skalierung 100 % und Kopf-/Fußzeilen ausschalten.",
    "help.privacyTitle": "Daten und Datenschutz",
    "help.privacyBody": "Barcode-Inhalte und Einstellungen bleiben in diesem Browser auf diesem Computer und werden nie hochgeladen. Browserdaten löschen entfernt auch den Entwurf.",
    "help.encodingTitle": "Zeichensatz",
    "help.encodingBody": "Code 128B unterstützt ASCII 32–126, also lateinische Buchstaben, Ziffern und gängige Sonderzeichen. Chinesische Zeichen, Umlaute und andere Nicht-ASCII-Zeichen werden nicht unterstützt.",
    "help.version": "Barcode-Etikettendruck v{version} · Code 128B · Offline-Anwendung",
  },
};

let currentLocale = "en";

export function resolveLocale(stored, languages = []) {
  if (SUPPORTED_LOCALES.includes(stored)) return stored;
  const list = Array.isArray(languages) ? languages : [languages];
  for (const language of list) {
    const code = String(language || "").toLowerCase();
    if (code.startsWith("zh")) return "zh";
    if (code.startsWith("de")) return "de";
    if (code.startsWith("en")) return "en";
  }
  return "en";
}

export function setLocale(locale) {
  currentLocale = SUPPORTED_LOCALES.includes(locale) ? locale : "en";
}

export function getLocale() {
  return currentLocale;
}

export function hasMessage(locale, key) {
  return Boolean(MESSAGES[locale] && Object.prototype.hasOwnProperty.call(MESSAGES[locale], key));
}

export function translate(locale, key, params = {}) {
  let template = MESSAGES[locale]?.[key];
  if (template === undefined) template = MESSAGES.en[key];
  if (template === undefined) return key;
  return String(template).replace(/\{(\w+)\}/g, (placeholder, name) =>
    params[name] === undefined ? placeholder : String(params[name]),
  );
}

export function t(key, params = {}) {
  return translate(currentLocale, key, params);
}

/** Update static markup carrying data-i18n* attributes for the current locale. */
export function applyTranslations(root = document) {
  for (const element of root.querySelectorAll("[data-i18n]")) {
    element.textContent = t(element.dataset.i18n);
  }
  for (const element of root.querySelectorAll("[data-i18n-placeholder]")) {
    element.setAttribute("placeholder", t(element.dataset.i18nPlaceholder));
  }
  for (const element of root.querySelectorAll("[data-i18n-title]")) {
    element.setAttribute("title", t(element.dataset.i18nTitle));
  }
  for (const element of root.querySelectorAll("[data-i18n-aria-label]")) {
    element.setAttribute("aria-label", t(element.dataset.i18nAriaLabel));
  }
}

/** Exposed read-only for completeness tests; runtime code should use t(). */
export function messageKeys(locale) {
  return Object.keys(MESSAGES[locale] || {});
}

export function rawMessage(locale, key) {
  return MESSAGES[locale]?.[key];
}
