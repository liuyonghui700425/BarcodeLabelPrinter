import { renderCode128Svg } from "./code128.js";
import { escapeHtml } from "./util.js";

function pageStyle(layout) {
  const s = layout.settings;
  return [
    `--columns:${layout.columns}`,
    `--gap-x:${s.gapX}mm`,
    `--gap-y:${s.gapY}mm`,
    `--page-margin:${s.margin}mm`,
    `--offset-x:${layout.offsetX}mm`,
    `--offset-y:${layout.offsetY}mm`,
  ].join(";");
}

/** One label: symbol, 2 mm quiet gutters, caption and optional border. */
export function renderLabelHtml(value, layout) {
  const s = layout.settings;
  const captionStyle = `font-size:${s.fontSize}pt${layout.paper.isA4 ? ";line-height:1.2" : ""}`;
  return (
    `<div class="barcode-label${s.border ? " bordered" : ""}">` +
    `<div class="barcode-quiet">${renderCode128Svg(value, s.width, s.height)}</div>` +
    `<div class="barcode-text" style="${captionStyle}"><span>${escapeHtml(value)}</span></div>` +
    `</div>`
  );
}

/** A printable page of labels. The same markup is used on screen and in the print iframe. */
export function renderPageHtml(layout, pageIndex) {
  const labels = layout.pages[pageIndex].map((value) => renderLabelHtml(value, layout)).join("");
  return (
    `<section class="barcode-print-page barcode-paper-${layout.settings.paper}" style="${pageStyle(layout)}">` +
    `${labels}<span class="barcode-page-number">${pageIndex + 1}/${layout.pageCount}</span></section>`
  );
}

export function renderPagesHtml(layout) {
  return layout.pages.map((_, pageIndex) => renderPageHtml(layout, pageIndex)).join("");
}

function rulerTicks(lengthMm, axis) {
  const ticks = [];
  const lastMajor = Math.floor(lengthMm / 10) * 10;
  for (let millimetres = 0; millimetres <= lastMajor; millimetres += 5) {
    const major = millimetres % 10 === 0;
    ticks.push(
      `<span class="barcode-paper-tick barcode-paper-tick-${axis} ${major ? "is-major" : "is-minor"}" ` +
        `style="--tick:${millimetres}mm"><i></i>${major ? `<b>${millimetres}</b>` : ""}</span>`,
    );
  }
  return ticks.join("");
}

/**
 * Preview-only wrapper: paper edges and rulers are added outside the printable page,
 * so they never become part of printed output.
 */
export function renderPreviewFrames(layout) {
  return layout.pages
    .map(
      (_, pageIndex) =>
        `<div class="barcode-paper-frame" style="--paper-width:${layout.paperWidth}mm;--paper-height:${layout.paperHeight}mm">` +
        `<div class="barcode-paper-ruler barcode-paper-ruler-x"><span class="barcode-ruler-unit">mm</span>${rulerTicks(layout.paperWidth, "x")}</div>` +
        `<div class="barcode-paper-ruler barcode-paper-ruler-y"><span class="barcode-ruler-unit">mm</span>${rulerTicks(layout.paperHeight, "y")}</div>` +
        renderPageHtml(layout, pageIndex) +
        `</div>`,
    )
    .join("");
}

/** Print-only CSS. Page boxes and offsets match the on-screen preview. */
export function buildPrintCss(layout) {
  const s = layout.settings;
  const pageHeight = layout.paperHeight - s.margin * 2;
  return [
    `@page{size:${layout.paper.printName};margin:${s.margin}mm}`,
    "*{box-sizing:border-box}",
    "html,body{margin:0!important;padding:0!important}",
    'body{font-family:Arial,"Microsoft YaHei",sans-serif;color:#000;-webkit-print-color-adjust:exact;print-color-adjust:exact}',
    `.barcode-print-page{position:relative;display:grid;grid-template-columns:repeat(var(--columns),max-content);align-content:start;justify-content:center;gap:var(--gap-y) var(--gap-x);height:${pageHeight}mm;break-after:page;page-break-after:always;overflow:hidden}`,
    ".barcode-print-page:last-child{break-after:auto;page-break-after:auto}",
    ".barcode-label{display:flex;flex-direction:column;align-items:center;width:max-content;padding:2mm;transform:translate(var(--offset-x),var(--offset-y))}",
    ".barcode-label.bordered{border:.3mm solid #111}",
    ".barcode-quiet{padding:0 2mm}",
    ".barcode-bars{display:block;fill:#000}",
    ".barcode-text{display:flex;justify-content:center;width:0;margin-top:1mm;white-space:nowrap}",
    ".barcode-text>span{flex:none}",
    ".barcode-page-number{position:absolute;right:0;bottom:0;font-size:8pt}",
  ].join("");
}

/** A complete, self-contained HTML document for printing in a hidden same-origin iframe. */
export function buildPrintDocument(layout, { title = "Barcode Labels", lang = "en" } = {}) {
  const safeLang = /^[a-z-]+$/i.test(lang) ? lang : "en";
  return (
    `<!doctype html><html lang="${safeLang}"><head><meta charset="utf-8">` +
    `<title>${escapeHtml(title)}</title><style>${buildPrintCss(layout)}</style></head>` +
    `<body>${renderPagesHtml(layout)}</body></html>`
  );
}
