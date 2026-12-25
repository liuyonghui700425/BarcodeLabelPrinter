import assert from "node:assert/strict";
import test from "node:test";

import {
  BarcodeLayoutError,
  DEFAULT_SETTINGS,
  MAX_LABELS,
  PAPERS,
  computeGrid,
  computeLayout,
  getFontSizeLimit,
  getHeightLimit,
  getLabelOverhead,
  getPaper,
  getWidthLimit,
  normalizeSettings,
} from "../src/layout.js";

const one = (value = "ABC", quantity = 1) => [{ value, quantity }];

test("default 4x6 label roll fits one column and four labels per page", () => {
  const layout = computeLayout(one("ABC"), DEFAULT_SETTINGS);
  assert.equal(layout.settings.paper, "4x6");
  assert.equal(layout.columns, 1);
  assert.equal(layout.rows, 4);
  assert.equal(layout.perPage, 4);
  assert.equal(layout.cellWidth, 88);
  assert.equal(layout.cellHeight, 34);
  assert.equal(layout.paperWidth, 102);
  assert.equal(layout.paperHeight, 152);
  assert.equal(layout.count, 1);
  assert.equal(layout.pageCount, 1);
  assert.deepEqual(layout.pages, [["ABC"]]);
});

test("narrow labels use two columns and wider gaps can force one", () => {
  const narrow = computeGrid({ ...DEFAULT_SETTINGS, width: 30 });
  assert.equal(narrow.columns, 2);
  assert.equal(narrow.perPage, 8);
  const gapTooWide = computeGrid({ ...DEFAULT_SETTINGS, width: 30, gapX: 30 });
  assert.equal(gapTooWide.columns, 1);
  assert.equal(gapTooWide.perPage, 4);
});

test("A4 portrait, landscape, border and font size affect the grid", () => {
  const portrait = computeGrid({ ...DEFAULT_SETTINGS, paper: "a4" });
  assert.equal(portrait.columns, 2);
  assert.equal(portrait.rows, 7);
  assert.equal(portrait.perPage, 14);
  assert.ok(Math.abs(portrait.cellHeight - 34.233333333333334) < 1e-9);

  const landscape = computeGrid({ ...DEFAULT_SETTINGS, paper: "a4-landscape" });
  assert.equal(landscape.columns, 3);
  assert.equal(landscape.rows, 5);
  assert.equal(landscape.perPage, 15);

  const bordered = computeGrid({ ...DEFAULT_SETTINGS, paper: "a4", border: true });
  assert.equal(bordered.columns, 2);
  assert.equal(bordered.rows, 7);
  assert.ok(Math.abs(bordered.cellHeight - 34.833333333333336) < 1e-9);

  const largeText = computeGrid({ ...DEFAULT_SETTINGS, paper: "a4", fontSize: 30 });
  assert.equal(largeText.columns, 2);
  assert.equal(largeText.rows, 6);
  assert.equal(largeText.perPage, 12);
});

test("plain label rolls ignore offsets for pagination while A4 accounts for positive vertical offset", () => {
  const label = computeGrid({ ...DEFAULT_SETTINGS, width: 30 }, { offsetX: 90, offsetY: 100 });
  assert.equal(label.columns, 2);
  assert.equal(label.rows, 4);
  assert.equal(label.offsetX, 90);
  assert.equal(label.offsetY, 100);

  const a4 = computeGrid({ ...DEFAULT_SETTINGS, paper: "a4" }, { offsetY: 100 });
  assert.equal(a4.columns, 2);
  assert.equal(a4.rows, 5);
  assert.equal(a4.perPage, 10);
  assert.equal(computeGrid({ ...DEFAULT_SETTINGS, paper: "a4" }, { offsetY: -50 }).rows, 7);
});

test("overrides change the preview geometry without mutating the defaults", () => {
  const layout = computeLayout(one("ABC"), DEFAULT_SETTINGS, { width: 50, height: 10, offsetY: 2 });
  assert.equal(layout.settings.width, 50);
  assert.equal(layout.settings.height, 10);
  assert.equal(layout.offsetY, 2);
  assert.equal(layout.cellWidth, 58);
  assert.equal(layout.cellHeight, 19);
  assert.deepEqual(DEFAULT_SETTINGS, {
    paper: "4x6",
    width: 80,
    height: 25,
    gapX: 3,
    gapY: 3,
    margin: 2,
    fontSize: 10,
    border: false,
  });
});

test("overhead and height limits match the A4 layout contract", () => {
  const overhead = getLabelOverhead(10, false);
  assert.ok(Math.abs(overhead - 9.233333333333333) < 1e-9);
  assert.ok(Math.abs(getLabelOverhead(10, true) - 9.833333333333334) < 1e-9);
  assert.equal(getLabelOverhead(0, false), 5);
  assert.equal(getHeightLimit(PAPERS.a4, 2, 10, false, 0), 283.7);
  assert.equal(getHeightLimit(PAPERS.a4, 2, 10, true, 0), 283.1);
  assert.equal(getHeightLimit(PAPERS.a4, 2, 10, false, 10), 273.7);
  assert.equal(getHeightLimit(PAPERS.a4, 2, 10, false, -30), 283.7);
  assert.equal(getHeightLimit(PAPERS["4x6"], 15, 30, true, 100), 100);
});

test("normalization clamps values per paper and keeps numeric types", () => {
  const label = normalizeSettings({
    paper: "4x6",
    width: 500,
    height: 500,
    gapX: -10,
    gapY: 99,
    margin: 50,
    fontSize: 200,
    border: 1,
  });
  assert.deepEqual(label, {
    paper: "4x6",
    width: 94,
    height: 100,
    gapX: 3,
    gapY: 30,
    margin: 15,
    fontSize: 30,
    border: true,
  });

  const a4 = normalizeSettings({
    ...DEFAULT_SETTINGS,
    paper: "a4",
    width: 500,
    height: 500,
    fontSize: 200,
  });
  assert.equal(a4.width, 197);
  assert.equal(a4.height, 237.2);
  assert.equal(a4.fontSize, 120);

  const fallback = normalizeSettings({ paper: "does-not-exist", width: "oops", height: null });
  assert.deepEqual(fallback, normalizeSettings(DEFAULT_SETTINGS));
  assert.equal(normalizeSettings({ paper: "4x8", margin: "x" }).paper, "4x8");
});

test("limits depend on paper and margin", () => {
  assert.equal(getWidthLimit(PAPERS["4x6"], 2), 94);
  assert.equal(getWidthLimit(PAPERS.a4, 2), 197);
  assert.equal(getWidthLimit(PAPERS.a4, 15), 171);
  assert.equal(getWidthLimit(PAPERS["a4-landscape"], 2), 284);
  assert.equal(getWidthLimit(PAPERS.a4, 100), 10);
  assert.equal(getFontSizeLimit(PAPERS["4x6"]), 30);
  assert.equal(getFontSizeLimit(PAPERS.a4), 120);
  assert.equal(getPaper("missing").id, "4x6");
  assert.equal(getPaper("a4-landscape").isA4, true);
});

test("quantities expand in order and paginate without dropping labels", () => {
  const layout = computeLayout(
    [
      { value: "FIRST", quantity: 9 },
      { value: "SECOND", quantity: 2 },
    ],
    DEFAULT_SETTINGS,
  );
  assert.equal(layout.perPage, 4);
  assert.equal(layout.count, 11);
  assert.equal(layout.pageCount, 3);
  assert.deepEqual(layout.pages, [
    ["FIRST", "FIRST", "FIRST", "FIRST"],
    ["FIRST", "FIRST", "FIRST", "FIRST"],
    ["FIRST", "SECOND", "SECOND"],
  ]);
  assert.equal(layout.pages.flat().length, 11);
});

test("empty values are skipped but a list with no printable value is an error", () => {
  const layout = computeLayout(
    [
      { value: "  ", quantity: 2 },
      { value: " OK-1 ", quantity: 1 },
    ],
    DEFAULT_SETTINGS,
  );
  assert.deepEqual(layout.pages.flat(), ["OK-1"]);

  for (const items of [[], null, [{ value: "", quantity: 1 }], [{ value: "   ", quantity: 3 }]]) {
    assert.throws(
      () => computeLayout(items, DEFAULT_SETTINGS),
      (error) => error instanceof BarcodeLayoutError && error.code === "EMPTY_LIST",
    );
  }
});

test("invalid characters and quantities raise stable error codes", () => {
  assert.throws(
    () => computeLayout([{ value: "中文", quantity: 1 }], DEFAULT_SETTINGS),
    (error) =>
      error instanceof BarcodeLayoutError &&
      error.code === "INVALID_BARCODE" &&
      error.detail === "中文",
  );
  for (const quantity of [0, 1000, 1.5, Number.NaN, "2"]) {
    assert.throws(
      () => computeLayout([{ value: "ABC", quantity }], DEFAULT_SETTINGS),
      (error) => error instanceof BarcodeLayoutError && error.code === "INVALID_QUANTITY",
      String(quantity),
    );
  }
});

test("the per-run label guard rejects oversized jobs before expanding them", () => {
  const items = Array.from({ length: 21 }, (_, index) => ({
    value: `ITEM-${index}`,
    quantity: 999,
  }));
  assert.ok(21 * 999 > MAX_LABELS);
  assert.throws(
    () => computeLayout(items, DEFAULT_SETTINGS),
    (error) =>
      error instanceof BarcodeLayoutError &&
      error.code === "TOO_MANY_LABELS" &&
      Number(error.detail) > MAX_LABELS,
  );
});
