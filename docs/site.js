(() => {
  "use strict";

  const MESSAGES = {
    zh: {
      languageLabel: "界面语言",
      skip: "跳到主要内容",
      brand: "条码标签打印",
      brandTagline: "绿色免安装 · 离线运行，为仓库打印而设计",
      eyebrow: "开源项目 · v1.0.0 · Windows 10/11 x64",
      heroTitle: "绿色免安装的条码标签打印工具",
      heroLead: "为仓库现场打造的离线 Code 128 标签打印工具。解压即用，无需安装；支持 Excel 导入、可视化预览和实际打印。",
      tryOnline: "在线运行",
      downloadZip: "下载绿色免安装版",
      pointNoInstall: "无需安装，解压即用",
      pointLocal: "数据只在本机处理",
      pointLanguages: "中文 / English / Deutsch",
      sourceLabel: "源代码：",
      windowTitle: "条码标签打印 · 界面预览",
      heroCaption: "真实程序截图 · 中文界面",
      greenKicker: "GREEN SOFTWARE",
      greenTitle: "绿色软件，解压即用",
      greenLead: "不需要安装程序，也不需要管理员权限。下载、解压、双击运行，就这么简单。",
      benefit1Title: "绿色便携，免安装",
      benefit1Body: "没有安装向导，不需要管理员权限。解压整个 ZIP 后直接运行 BarcodeLabelPrinter.exe。",
      benefit2Title: "无需额外运行环境",
      benefit2Body: "无需另装 Python、Node.js 或数据库。Windows 10/11 x64 使用系统中已有的 Edge 或 Chrome。",
      benefit3Title: "离线运行，本地处理",
      benefit3Body: "条码、Excel 文件、草稿和设置只在本机处理，不上传服务器；无账号、无遥测。",
      benefit4Title: "完整功能，开箱即用",
      benefit4Body: "Excel 导入、Code 128B、四种纸张、可视化打印预览、系统打印和打印统计全部具备。",
      featuresKicker: "WHAT IT DOES",
      featuresTitle: "从条码数据到标签，流程完整",
      featuresLead: "为仓库标签打印而设计，同时把常用格式、打印校准和三语界面做得简单直接。",
      feature1Title: "Excel 导入",
      feature1Body: "支持 .xlsx、.xlsm、.xls，选择工作表与条码列，预览可导入数量，保留带前导零的编号。",
      feature2Title: "Code 128B",
      feature2Body: "标准校验位，清晰可拉伸的矢量条码。支持 ASCII 32–126，每个条码可打印 1–999 张。",
      feature3Title: "四种纸张",
      feature3Body: "4×6、4×8 标签纸，以及 A4 纵向和横向。宽度、高度、间距、边距、字号和边框均可调整。",
      feature4Title: "所见即所得预览",
      feature4Body: "拖动滑块调整左右/上下位置、条码宽度/高度、文字字号；带毫米刻度、纸张切换、适合窗口缩放和溢出警告。",
      feature5Title: "实际系统打印",
      feature5Body: "按真实纸张尺寸生成打印文档，通过系统打印对话框输出。界面、标尺和调节提示不会进入打印内容。",
      feature6Title: "三语界面 · 本地数据",
      feature6Body: "中文、English、Deutsch 随时切换；草稿自动保存在本机浏览器，无账号、无上传、无外部字体或 CDN。",
      downloadKicker: "WINDOWS 10/11 X64 · PORTABLE ZIP",
      downloadTitle: "下载绿色便携版",
      downloadLead: "下载 ZIP 后解压整个文件夹，运行 BarcodeLabelPrinter.exe。无需安装程序、管理员权限、Python、Node.js 或数据库。",
      downloadNote: "构建未签名，Windows SmartScreen 可能提示“未知发布者”。请从本仓库 Release 下载并核对 SHA-256。",
      downloadButton: "下载 Windows ZIP · v1.0.0",
      checksumButton: "SHA-256 校验文件",
      releaseButton: "Release 说明",
      footerOpen: "在线运行",
      readmeLabel: "使用说明",
      title: "条码标签打印 · 绿色免安装的离线标签工具",
      meta: "绿色免安装、离线运行的 Code 128 条码标签打印工具。支持 Excel 导入、可视化预览和实际打印。",
      heroImageAlt: "条码标签打印中文界面",
      readme: "README.zh-CN.md"
    },
    en: {
      languageLabel: "Interface language",
      skip: "Skip to main content",
      brand: "Barcode Label Printer",
      brandTagline: "Green, no-install · offline for the warehouse floor",
      eyebrow: "Open source · v1.0.0 · Windows 10/11 x64",
      heroTitle: "Green, no-install barcode label printing",
      heroLead: "Offline Code 128 label printing built for the warehouse floor. Extract and run — no installation. Import Excel, fine-tune the print preview and print.",
      tryOnline: "Try it online",
      downloadZip: "Download portable ZIP",
      pointNoInstall: "No installation — extract and run",
      pointLocal: "Your data stays on this device",
      pointLanguages: "中文 / English / Deutsch",
      sourceLabel: "Source code:",
      windowTitle: "Barcode Label Printer · interface preview",
      heroCaption: "Actual application screenshot · English interface",
      greenKicker: "GREEN SOFTWARE",
      greenTitle: "Green software — extract and run",
      greenLead: "No installer and no administrator rights. Download, extract, double-click, done.",
      benefit1Title: "Portable, no installation",
      benefit1Body: "No setup wizard or administrator rights. Extract the whole ZIP and run BarcodeLabelPrinter.exe directly.",
      benefit2Title: "No extra runtime needed",
      benefit2Body: "No Python, Node.js or database to install. Windows 10/11 x64 uses the Edge or Chrome already on the system.",
      benefit3Title: "Offline and local",
      benefit3Body: "Barcodes, Excel files, drafts and settings stay on this computer and are never uploaded. No account, no telemetry.",
      benefit4Title: "Complete and ready to use",
      benefit4Body: "Excel import, Code 128B, four paper presets, adjustable print preview, system printing and live layout totals are all included.",
      featuresKicker: "WHAT IT DOES",
      featuresTitle: "From barcode data to labels, end to end",
      featuresLead: "Built for warehouse label printing, with practical formats, print calibration and a clear three-language interface.",
      feature1Title: "Excel import",
      feature1Body: "Supports .xlsx, .xlsm and .xls. Choose a worksheet and barcode column, preview how many values can be imported and keep leading-zero codes.",
      feature2Title: "Code 128B",
      feature2Body: "Standard check symbol and crisp, stretchable vector bars. Supports ASCII 32–126 and 1–999 copies per barcode.",
      feature3Title: "Four paper presets",
      feature3Body: "4×6 and 4×8 labels plus A4 portrait and landscape. Adjust width, height, gaps, margin, text size and border.",
      feature4Title: "WYSIWYG preview",
      feature4Body: "Drag sliders for horizontal/vertical position, barcode width/height and text size. Includes millimetre rulers, paper switching, fit-to-window zoom and overflow warnings.",
      feature5Title: "Real system printing",
      feature5Body: "Builds a print document with the real paper size and sends it through the system print dialog. Interface, rulers and hints are never printed.",
      feature6Title: "Trilingual interface · local data",
      feature6Body: "Chinese, English and German switch instantly. Drafts autosave in this browser — no account, uploads, external fonts or CDN.",
      downloadKicker: "WINDOWS 10/11 X64 · PORTABLE ZIP",
      downloadTitle: "Download the portable edition",
      downloadLead: "Download the ZIP, extract the whole folder and run BarcodeLabelPrinter.exe. No installer, administrator rights, Python, Node.js or database are required.",
      downloadNote: "The build is unsigned, so Windows SmartScreen may label the publisher as unknown. Download from this repository's Release and verify SHA-256.",
      downloadButton: "Download Windows ZIP · v1.0.0",
      checksumButton: "SHA-256 checksums",
      releaseButton: "Release notes",
      footerOpen: "Run online",
      readmeLabel: "Documentation",
      title: "Barcode Label Printer · Green, no-install label printing",
      meta: "Green, no-install, offline Code 128 barcode label printer with Excel import, adjustable print preview and Chinese, English and German interface.",
      heroImageAlt: "Barcode Label Printer interface in English",
      readme: "README.md"
    },
    de: {
      languageLabel: "Oberflächensprache",
      skip: "Zum Hauptinhalt springen",
      brand: "Barcode-Etikettendruck",
      brandTagline: "Portabel, ohne Installation · offline für die Lagerhalle",
      eyebrow: "Open Source · v1.0.0 · Windows 10/11 x64",
      heroTitle: "Portabler Barcode-Etikettendruck ohne Installation",
      heroLead: "Offline-Code-128-Etikettendruck für die Lagerhalle. Entpacken und starten – ohne Installation. Excel importieren, Druckvorschau justieren und drucken.",
      tryOnline: "Online starten",
      downloadZip: "Portables ZIP herunterladen",
      pointNoInstall: "Keine Installation – entpacken und starten",
      pointLocal: "Daten bleiben auf diesem Gerät",
      pointLanguages: "中文 / English / Deutsch",
      sourceLabel: "Quellcode:",
      windowTitle: "Barcode-Etikettendruck · Oberflächenvorschau",
      heroCaption: "Echter Anwendungs-Screenshot · deutsche Oberfläche",
      greenKicker: "GRÜNE SOFTWARE",
      greenTitle: "Grüne Software – entpacken und starten",
      greenLead: "Kein Installationsprogramm und keine Administratorrechte. Herunterladen, entpacken, doppelklicken – fertig.",
      benefit1Title: "Portabel, ohne Installation",
      benefit1Body: "Kein Setup-Assistent, keine Administratorrechte. Das gesamte ZIP entpacken und BarcodeLabelPrinter.exe direkt starten.",
      benefit2Title: "Keine zusätzliche Laufzeit",
      benefit2Body: "Python, Node.js oder eine Datenbank müssen nicht installiert werden. Unter Windows 10/11 x64 wird das vorhandene Edge oder Chrome verwendet.",
      benefit3Title: "Offline und lokal",
      benefit3Body: "Barcodes, Excel-Dateien, Entwürfe und Einstellungen bleiben auf diesem Computer und werden nie hochgeladen. Kein Konto, keine Telemetrie.",
      benefit4Title: "Vollständig und sofort einsatzbereit",
      benefit4Body: "Excel-Import, Code 128B, vier Papierformate, anpassbare Druckvorschau, Systemdruck und Live-Summen sind enthalten.",
      featuresKicker: "FUNKTIONEN",
      featuresTitle: "Von den Barcodedaten bis zum Etikett",
      featuresLead: "Für den Etikettendruck im Lager entwickelt – mit praktischen Formaten, Druckkalibrierung und klarer dreisprachiger Oberfläche.",
      feature1Title: "Excel-Import",
      feature1Body: "Unterstützt .xlsx, .xlsm und .xls. Arbeitsblatt und Barcode-Spalte wählen, importierbare Werte in der Vorschau prüfen und führende Nullen erhalten.",
      feature2Title: "Code 128B",
      feature2Body: "Standard-Prüfzeichen und gestochen scharfe, streckbare Vektorbalken. Unterstützt ASCII 32–126 und 1–999 Kopien pro Barcode.",
      feature3Title: "Vier Papierformate",
      feature3Body: "4×6 und 4×8 Etiketten sowie A4 hoch und quer. Breite, Höhe, Abstände, Rand, Textgröße und Rahmen sind einstellbar.",
      feature4Title: "WYSIWYG-Vorschau",
      feature4Body: "Regler für horizontale/vertikale Position, Barcode-Breite/-Höhe und Textgröße. Mit Millimeterlinealen, Papierwechsel, Zoom „An Fenster anpassen“ und Warnung bei Überlauf.",
      feature5Title: "Echter Systemdruck",
      feature5Body: "Erzeugt ein Druckdokument im tatsächlichen Papierformat und öffnet den Systemdruckdialog. Oberfläche, Lineale und Hinweise werden nie gedruckt.",
      feature6Title: "Dreisprachig · lokale Daten",
      feature6Body: "Chinesisch, Englisch und Deutsch lassen sich sofort umschalten. Entwürfe werden automatisch in diesem Browser gespeichert – kein Konto, kein Upload, keine externen Schriften oder CDNs.",
      downloadKicker: "WINDOWS 10/11 X64 · PORTABLES ZIP",
      downloadTitle: "Portable Edition herunterladen",
      downloadLead: "ZIP herunterladen, den gesamten Ordner entpacken und BarcodeLabelPrinter.exe starten. Es werden kein Installationsprogramm, keine Administratorrechte, kein Python, kein Node.js und keine Datenbank benötigt.",
      downloadNote: "Der Build ist nicht signiert; Windows SmartScreen kann den Herausgeber als unbekannt melden. Vom Release dieses Repositorys herunterladen und SHA-256 prüfen.",
      downloadButton: "Windows-ZIP herunterladen · v1.0.0",
      checksumButton: "SHA-256-Prüfsummen",
      releaseButton: "Release-Hinweise",
      footerOpen: "Online starten",
      readmeLabel: "Dokumentation",
      title: "Barcode-Etikettendruck · Portables Drucken ohne Installation",
      meta: "Portables, installationsfreies Offline-Code-128-Etikettendruckprogramm mit Excel-Import, anpassbarer Druckvorschau und Oberfläche auf Chinesisch, Englisch und Deutsch.",
      heroImageAlt: "Oberfläche von Barcode Label Printer auf Deutsch",
      readme: "README.de.md"
    }
  };

  const LOCALES = ["zh", "en", "de"];
  const HTML_LANG = { zh: "zh-CN", en: "en", de: "de" };
  const STORAGE_KEY = "blp.site.lang";
  const buttons = Array.from(document.querySelectorAll("[data-site-lang]"));
  const translatable = Array.from(document.querySelectorAll("[data-i18n]"));
  const heroShot = document.getElementById("hero-shot");
  const launchLinks = [document.getElementById("hero-launch"), document.getElementById("footer-launch")];
  const readmeLink = document.getElementById("footer-readme");
  const metaDescription = document.querySelector('meta[name="description"]');
  const languageGroup = document.querySelector(".site-languages");

  let current = "zh";

  function readStored() {
    try {
      return localStorage.getItem(STORAGE_KEY);
    } catch {
      return null;
    }
  }

  function store(locale) {
    try {
      localStorage.setItem(STORAGE_KEY, locale);
    } catch {
      // The language still switches when browser storage is unavailable.
    }
  }

  function browserLocale() {
    const candidates = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || ""];
    for (const candidate of candidates) {
      const lower = String(candidate).toLowerCase();
      if (lower.startsWith("zh")) return "zh";
      if (lower.startsWith("de")) return "de";
      if (lower.startsWith("en")) return "en";
    }
    return "zh";
  }

  function applyLanguage(locale, options = {}) {
    const next = LOCALES.includes(locale) ? locale : "zh";
    const messages = MESSAGES[next];
    current = next;
    document.documentElement.lang = HTML_LANG[next];
    document.title = messages.title;
    if (metaDescription) metaDescription.setAttribute("content", messages.meta);

    for (const node of translatable) {
      const value = messages[node.dataset.i18n];
      if (typeof value === "string") node.textContent = value;
    }

    for (const button of buttons) {
      const active = button.dataset.siteLang === next;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-pressed", active ? "true" : "false");
    }

    if (languageGroup) languageGroup.setAttribute("aria-label", messages.languageLabel);
    for (const link of launchLinks) {
      if (link) link.href = `./app/?lang=${next}`;
    }
    if (readmeLink) {
      readmeLink.href = `https://github.com/liuyonghui700425/BarcodeLabelPrinter/blob/main/${messages.readme}`;
    }
    if (heroShot) {
      heroShot.src = `./screenshots/app-${next}.png`;
      heroShot.alt = messages.heroImageAlt;
    }
    store(next);

    if (options.fromUser && window.history && window.history.replaceState) {
      const url = new URL(window.location.href);
      url.searchParams.set("lang", next);
      window.history.replaceState(null, "", url);
    }
  }

  for (const button of buttons) {
    button.addEventListener("click", () => applyLanguage(button.dataset.siteLang, { fromUser: true }));
  }

  const requested = new URLSearchParams(window.location.search).get("lang");
  const initial = LOCALES.includes(requested) ? requested : LOCALES.includes(readStored()) ? readStored() : browserLocale();
  applyLanguage(initial);
})();
