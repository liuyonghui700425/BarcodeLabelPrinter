import assert from "node:assert/strict";
import test from "node:test";

import { DEFAULT_SETTINGS, computeLayout } from "../src/layout.js";
import {
  buildPrintCss,
  buildPrintDocument,
  renderLabelHtml,
  renderPageHtml,
  renderPagesHtml,
  renderPreviewFrames,
} from "../src/markup.js";

function sampleLayout(overrides = {}) {
  return computeLayout(
    [
      { value: 'A&B<"', quantity: 2 },
      { value: "SKU 123", quantity: 1 },
    ],
    { ...DEFAULT_SETTINGS, ...overrides },
  );
}

test("a label contains the SVG, escaped caption and optional border", () => {
  const layout = sampleLayout();
  const html = renderLabelHtml('A&B<"', layout);
  assert.match(html, /^<div class="barcode-label">/);
  assert.match(html, /<div class="barcode-quiet"><svg class="barcode-bars"/);
  assert.match(html, /aria-label="A&amp;B&lt;&quot;"/);
  assert.match(html, /<div class="barcode-text" style="font-size:10pt"><span>A&amp;B&lt;&quot;<\/span><\/div>/);
  assert.equal(html.endsWith("</div>"), true);

  const bordered = computeLayout([{ value: "ABC", quantity: 1 }], { ...DEFAULT_SETTINGS, border: true });
  assert.match(renderLabelHtml("ABC", bordered), /^<div class="barcode-label bordered">/);
});

test("A4 labels add the 1.2 line-height caption style", () => {
  const layout = computeLayout([{ value: "ABC", quantity: 1 }], { ...DEFAULT_SETTINGS, paper: "a4" });
  assert.match(renderLabelHtml("ABC", layout), /style="font-size:10pt;line-height:1.2"/);
});

test("pages carry layout variables, every label and a page counter", () => {
  const layout = computeLayout(
    [{ value: "ONE", quantity: 4 }, { value: "TWO", quantity: 2 }],
    DEFAULT_SETTINGS,
  );
  assert.equal(layout.pageCount, 2);
  const first = renderPageHtml(layout, 0);
  assert.match(first, /^<section class="barcode-print-page barcode-paper-4x6"/);
  assert.match(first, /--columns:1;--gap-x:3mm;--gap-y:3mm;--page-margin:2mm;--offset-x:0mm;--offset-y:0mm/);
  assert.equal((first.match(/<div class="barcode-label/g) || []).length, 4);
  assert.match(first, /class="barcode-page-number">1\/2</);
  const second = renderPageHtml(layout, 1);
  assert.equal((second.match(/<div class="barcode-label/g) || []).length, 2);
  assert.match(second, /class="barcode-page-number">2\/2</);
  assert.match(renderPagesHtml(layout), /ONE[\s\S]*ONE[\s\S]*ONE[\s\S]*ONE[\s\S]*TWO[\s\S]*TWO/);
});

test("preview frames add millimetre rulers outside the page and never inside the labels", () => {
  const layout = sampleLayout();
  const frames = renderPreviewFrames(layout);
  assert.equal((frames.match(/class="barcode-paper-frame"/g) || []).length, layout.pageCount);
  assert.match(frames, /--paper-width:102mm;--paper-height:152mm/);
  assert.match(frames, /barcode-paper-ruler-x/);
  assert.match(frames, /barcode-paper-ruler-y/);
  assert.match(frames, /--tick:100mm/);
  assert.match(frames, /--tick:150mm/);
  const pageStart = frames.indexOf('<section class="barcode-print-page');
  const pageEnd = frames.indexOf("</section>", pageStart);
  const pageOnly = frames.slice(pageStart, pageEnd);
  assert.doesNotMatch(pageOnly, /barcode-paper-tick|barcode-paper-ruler/);
});

test("preview rulers show 100 mm and 150 mm endpoints for label stock", () => {
  const frames = renderPreviewFrames(sampleLayout({ paper: "4x8" }));
  assert.match(frames, /--paper-height:203mm/);
  assert.match(frames, /--tick:200mm/);
  assert.equal(
    (frames.match(/class="barcode-paper-tick barcode-paper-tick-x is-major"/g) || []).length,
    11,
  );
  assert.equal(
    (frames.match(/class="barcode-paper-tick barcode-paper-tick-y is-major"/g) || []).length,
    21,
  );
  assert.equal(
    (frames.match(/class="barcode-paper-tick barcode-paper-tick-x is-minor"/g) || []).length,
    10,
  );
  assert.equal(
    (frames.match(/class="barcode-paper-tick barcode-paper-tick-y is-minor"/g) || []).length,
    20,
  );
  assert.match(frames, /--tick:155mm/);
  assert.match(frames, /is-minor" style="--tick:155mm"><i><\/i><\/span>/);
});

test("print CSS uses matching page sizes and no on-screen ruler chrome", () => {
  const layout = sampleLayout({ paper: "a4-landscape" });
  const css = buildPrintCss(layout);
  assert.match(css, /^@page\{size:A4 landscape;margin:2mm\}/);
  assert.match(css, /height:206mm/);
  assert.match(css, /break-after:page/);
  assert.match(css, /\.barcode-page-number\{position:absolute;right:0;bottom:0;font-size:8pt\}/);
  assert.doesNotMatch(css, /barcode-paper-frame|barcode-paper-tick|barcode-paper-ruler/);

  assert.match(buildPrintCss(sampleLayout({ paper: "4x6" })), /^@page\{size:4in 6in;margin:2mm\}/);
  assert.match(buildPrintCss(sampleLayout({ paper: "4x8" })), /^@page\{size:4in 8in;margin:2mm\}/);
  assert.match(buildPrintCss(sampleLayout({ paper: "a4" })), /^@page\{size:A4 portrait;margin:2mm\}/);
});

test("print document is self-contained and escapes the title", () => {
  const layout = sampleLayout();
  const html = buildPrintDocument(layout, { title: 'A&B "Labels" <1>', lang: "de" });
  assert.match(html, /^<!doctype html><html lang="de">/);
  assert.match(html, /<meta charset="utf-8">/);
  assert.match(html, /<title>A&amp;B &quot;Labels&quot; &lt;1&gt;<\/title>/);
  assert.match(html, /@page\{size:4in 6in;margin:2mm\}/);
  assert.match(html, /<body><section class="barcode-print-page/);
  assert.equal((html.match(/<section class="barcode-print-page/g) || []).length, layout.pageCount);
  assert.doesNotMatch(html, /<script|https?:\/\//i);
  const fallbackLang = buildPrintDocument(layout, { title: "x", lang: '"><script>' });
  assert.match(fallbackLang, /<html lang="en">/);
});

test("print document carries preview adjustments into CSS variables", () => {
  const layout = computeLayout(
    [{ value: "ABC", quantity: 2 }],
    { ...DEFAULT_SETTINGS, paper: "a4" },
    { offsetX: -3.5, offsetY: 7, width: 55.5, height: 18.2, fontSize: 13 },
  );
  const html = buildPrintDocument(layout, { title: "Adjusted" });
  assert.match(html, /--offset-x:-3\.5mm;--offset-y:7mm/);
  assert.match(html, /style="width:55\.5mm;height:18\.2mm"/);
  assert.match(html, /style="font-size:13pt;line-height:1\.2"/);
});
