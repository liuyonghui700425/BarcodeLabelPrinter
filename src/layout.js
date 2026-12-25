import { cleanBarcodeValue, isEncodable } from "./code128.js";

/** The physical paper sizes used by the original print module, in millimetres. */
export const PAPERS = Object.freeze({
  "4x6": Object.freeze({
    id: "4x6", widthMm: 102, heightMm: 152, printName: "4in 6in", isA4: false,
  }),
  "4x8": Object.freeze({
    id: "4x8", widthMm: 102, heightMm: 203, printName: "4in 8in", isA4: false,
  }),
  a4: Object.freeze({
    id: "a4", widthMm: 210, heightMm: 297, printName: "A4 portrait", isA4: true,
  }),
  "a4-landscape": Object.freeze({
    id: "a4-landscape", widthMm: 297, heightMm: 210, printName: "A4 landscape", isA4: true,
  }),
});

export const PAPER_ORDER = Object.freeze(["4x6", "4x8", "a4", "a4-landscape"]);

export const DEFAULT_SETTINGS = Object.freeze({
  paper: "4x6",
  width: 80,
  height: 25,
  gapX: 3,
  gapY: 3,
  margin: 2,
  fontSize: 10,
  border: false,
});

export const SETTING_LIMITS = Object.freeze({
  width: Object.freeze({ min: 10, maxLabel: 94 }),
  height: Object.freeze({ min: 5, maxLabel: 100 }),
  gapX: Object.freeze({ min: 3, max: 30 }),
  gapY: Object.freeze({ min: 0, max: 30 }),
  margin: Object.freeze({ min: 0, max: 15 }),
  fontSize: Object.freeze({ min: 6, maxLabel: 30, maxA4: 120 }),
});

export const MAX_LABELS = 20000;

export class BarcodeLayoutError extends Error {
  constructor(code, detail = "") {
    super(code);
    this.name = "BarcodeLayoutError";
    this.code = code;
    this.detail = detail;
  }
}

export function getPaper(id) {
  return PAPERS[id] || PAPERS[DEFAULT_SETTINGS.paper];
}

export function getFontSizeLimit(paper) {
  return paper.isA4 ? SETTING_LIMITS.fontSize.maxA4 : SETTING_LIMITS.fontSize.maxLabel;
}

/** Height of everything in a label cell except the bars themselves (mm). */
export function getLabelOverhead(fontSize, border) {
  return Math.max(0, Number(fontSize) || 0) * 25.4 / 72 * 1.2 + 5 + (border ? 0.6 : 0);
}

/**
 * A4 uses the available width for as many columns as fit. Label rolls can use two
 * columns when two narrow labels fit side by side, otherwise one.
 */
export function getWidthLimit(paper, margin) {
  if (!paper.isA4) return SETTING_LIMITS.width.maxLabel;
  const usable = Number(paper.widthMm) - 2 * (Number(margin) || 0) - 8.6;
  return Math.max(SETTING_LIMITS.width.min, Math.floor(usable));
}

/** On A4 the barcode height shrinks as the caption grows so a cell stays on the paper. */
export function getHeightLimit(paper, margin, fontSize, border, offsetY = 0) {
  if (!paper.isA4) return SETTING_LIMITS.height.maxLabel;
  const room =
    paper.heightMm -
    2 * Math.max(0, Number(margin) || 0) -
    Math.max(0, Number(offsetY) || 0) -
    getLabelOverhead(fontSize, border);
  return Math.max(SETTING_LIMITS.height.min, Math.floor(room * 10) / 10);
}

/**
 * Clamp raw form values to a usable print geometry. The order mirrors how the
 * original dialog synchronised its numeric limits when the paper changed.
 */
export function normalizeSettings(raw = {}) {
  const source = raw && typeof raw === "object" ? raw : {};
  const paper = getPaper(source.paper);
  const numberOr = (key, fallback) => {
    const value = source[key];
    if (value === null || value === undefined || value === "") return fallback;
    const number = Number(value);
    return Number.isFinite(number) ? number : fallback;
  };

  const margin = Math.min(
    SETTING_LIMITS.margin.max,
    Math.max(SETTING_LIMITS.margin.min, numberOr("margin", DEFAULT_SETTINGS.margin)),
  );
  const gapX = Math.min(
    SETTING_LIMITS.gapX.max,
    Math.max(SETTING_LIMITS.gapX.min, numberOr("gapX", DEFAULT_SETTINGS.gapX)),
  );
  const gapY = Math.min(
    SETTING_LIMITS.gapY.max,
    Math.max(SETTING_LIMITS.gapY.min, numberOr("gapY", DEFAULT_SETTINGS.gapY)),
  );
  const fontSizeMax = getFontSizeLimit(paper);
  const fontSize = Math.min(
    fontSizeMax,
    Math.max(SETTING_LIMITS.fontSize.min, numberOr("fontSize", DEFAULT_SETTINGS.fontSize)),
  );
  const border = Boolean(source.border);

  const widthMax = getWidthLimit(paper, margin);
  const width = Math.min(
    widthMax,
    Math.max(SETTING_LIMITS.width.min, numberOr("width", DEFAULT_SETTINGS.width)),
  );
  const heightMax = getHeightLimit(paper, margin, fontSize, border, 0);
  const height = Math.min(
    heightMax,
    Math.max(SETTING_LIMITS.height.min, numberOr("height", DEFAULT_SETTINGS.height)),
  );

  return { paper: paper.id, width, height, gapX, gapY, margin, fontSize, border };
}

/**
 * Pure layout calculation shared by the live preview and by generated print documents.
 * `overrides` carries temporary preview adjustments (offsetX, offsetY and sizes).
 */
export function computeGrid(rawSettings, overrides = {}) {
  const base = normalizeSettings(rawSettings);
  const settings = { ...base };
  for (const key of ["width", "height", "gapX", "gapY", "margin", "fontSize"]) {
    if (overrides[key] !== undefined && Number.isFinite(Number(overrides[key]))) {
      settings[key] = Number(overrides[key]);
    }
  }
  settings.border = typeof overrides.border === "boolean" ? overrides.border : base.border;

  const offsetX = Number.isFinite(Number(overrides.offsetX)) ? Number(overrides.offsetX) : 0;
  const offsetY = Number.isFinite(Number(overrides.offsetY)) ? Number(overrides.offsetY) : 0;
  const paper = getPaper(settings.paper);
  const quiet = 2;
  const cellWidth = settings.width + quiet * 2 + 4;
  const cellHeight =
    settings.height +
    (paper.isA4 ? getLabelOverhead(settings.fontSize, settings.border) : Math.max(5, settings.fontSize * 0.42) + 4);
  const availableWidth = paper.widthMm - settings.margin * 2;
  const availableHeight = paper.heightMm - settings.margin * 2;

  const columns = paper.isA4
    ? Math.max(
        1,
        Math.floor(
          (availableWidth + settings.gapX) /
            (cellWidth + settings.gapX + (settings.border ? 0.6 : 0)),
        ),
      )
    : cellWidth * 2 + settings.gapX <= availableWidth
      ? 2
      : 1;
  const rows = Math.max(
    1,
    Math.floor(
      (availableHeight +
        settings.gapY -
        (paper.isA4 ? Math.max(0, offsetY) : 0)) /
        (cellHeight + settings.gapY),
    ),
  );

  return {
    settings,
    paper,
    paperWidth: paper.widthMm,
    paperHeight: paper.heightMm,
    offsetX,
    offsetY,
    columns,
    rows,
    perPage: columns * rows,
    availableWidth,
    availableHeight,
    cellWidth,
    cellHeight,
  };
}

/**
 * Expand the print list into label pages. Empty values are ignored, non-ASCII values
 * and invalid quantities raise a BarcodeLayoutError with a stable code for the UI.
 */
export function computeLayout(items, rawSettings, overrides = {}) {
  const grid = computeGrid(rawSettings, overrides);
  const expanded = [];
  for (const item of Array.isArray(items) ? items : []) {
    const value = cleanBarcodeValue(item?.value);
    if (!value) continue;
    if (!isEncodable(value)) throw new BarcodeLayoutError("INVALID_BARCODE", value);
    const quantity = item?.quantity;
    if (typeof quantity !== "number" || !Number.isInteger(quantity) || quantity < 1 || quantity > 999) {
      throw new BarcodeLayoutError("INVALID_QUANTITY", value);
    }
    if (expanded.length + quantity > MAX_LABELS) {
      throw new BarcodeLayoutError("TOO_MANY_LABELS", String(expanded.length + quantity));
    }
    for (let copy = 0; copy < quantity; copy += 1) expanded.push(value);
  }
  if (!expanded.length) throw new BarcodeLayoutError("EMPTY_LIST");

  const pageCount = Math.ceil(expanded.length / grid.perPage);
  const pages = [];
  for (let pageIndex = 0; pageIndex < pageCount; pageIndex += 1) {
    pages.push(expanded.slice(pageIndex * grid.perPage, (pageIndex + 1) * grid.perPage));
  }
  return { ...grid, count: expanded.length, pageCount, pages };
}
