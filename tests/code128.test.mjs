import assert from "node:assert/strict";
import test from "node:test";

import {
  CODE128_PATTERNS,
  Code128Error,
  cleanBarcodeValue,
  encodeCode128B,
  isEncodable,
  renderCode128Svg,
} from "../src/code128.js";

test("Code 128 pattern table contains 107 symbols", () => {
  assert.equal(CODE128_PATTERNS.length, 107);
  for (const [index, pattern] of CODE128_PATTERNS.entries()) {
    assert.match(pattern, /^[1-4]+$/);
    assert.equal(pattern.length, index === 106 ? 7 : 6);
    assert.equal(
      [...pattern].reduce((sum, width) => sum + Number(width), 0),
      index === 106 ? 13 : 11,
    );
  }
  assert.equal(CODE128_PATTERNS[104], "211214"); // Start B
  assert.equal(CODE128_PATTERNS[106], "2331112"); // Stop
});

test("encodes HELLO in Code Set B with the standard checksum", () => {
  const encoded = encodeCode128B("HELLO");
  assert.deepEqual(encoded.codes, [104, 40, 37, 44, 44, 47, 40, 106]);
  assert.equal(encoded.checksum, 40);
  assert.equal(encoded.totalModules, 90);
  assert.equal(encoded.text, "HELLO");
  assert.equal(encoded.bars.length > 0, true);
  assert.equal(encoded.bars[0].x, 0);
  const last = encoded.bars.at(-1);
  assert.equal(last.x + last.width, encoded.totalModules);
  for (let index = 1; index < encoded.bars.length; index += 1) {
    const previous = encoded.bars[index - 1];
    // Bars are separated by one or more space modules, so their positions are strictly increasing.
    assert.ok(encoded.bars[index].x > previous.x + previous.width);
  }
});

test("numeric data stays in Code Set B and gets the expected checksum", () => {
  const encoded = encodeCode128B("123456");
  assert.deepEqual(encoded.codes, [104, 17, 18, 19, 20, 21, 22, 16, 106]);
  assert.equal(encoded.checksum, 16);
  assert.equal(encoded.totalModules, 101);
});

test("ASCII boundaries and common symbols are encodable", () => {
  assert.equal(isEncodable(" ~"), true);
  assert.equal(encodeCode128B(" ~").text, "~");
  const encoded = encodeCode128B("!~");
  assert.deepEqual(encoded.codes, [104, 1, 94, 87, 106]);
  assert.equal(isEncodable('A&B<C>D"E\'F'), true);
  assert.equal(isEncodable("A".repeat(256)), true);
  // A space is supported inside a value; outer whitespace is trimmed before encoding.
  assert.equal(isEncodable(" "), false);
  assert.equal(isEncodable("A B"), true);
  for (let code = 33; code <= 126; code += 1) {
    assert.equal(isEncodable(String.fromCharCode(code)), true, `character ${code}`);
  }
  const all = "! " + Array.from({ length: 93 }, (_, index) => String.fromCharCode(34 + index)).join("");
  assert.equal(all.length, 95);
  assert.equal(encodeCode128B(all).codes.length, 95 + 3);
  assert.equal(isEncodable("A B"), true);
});

test("only printable ASCII is accepted and whitespace-only values are rejected", () => {
  for (const value of ["", "   ", "\t\n"]) {
    assert.equal(isEncodable(value), false);
    assert.throws(
      () => encodeCode128B(value),
      (error) => error instanceof Code128Error && error.code === "EMPTY",
    );
  }
  for (const value of ["中文", "Grüße", "émoji-😀", "A\tB", "line\nbreak", "A\u0000B"]) {
    assert.equal(isEncodable(value), false, value);
    assert.throws(
      () => encodeCode128B(value),
      (error) => error instanceof Code128Error && error.code === "NON_ASCII",
      value,
    );
  }
});

test("cleans leading and trailing whitespace before encoding", () => {
  assert.equal(cleanBarcodeValue("  HW-001 \r\n"), "HW-001");
  assert.equal(encodeCode128B("  HW-001 \r\n").text, "HW-001");
  assert.equal(encodeCode128B("  HW-001 \r\n").checksum, encodeCode128B("HW-001").checksum);
});

test("renders an SVG with stretched bars and an escaped accessible label", () => {
  const svg = renderCode128Svg('A&B"<', 80, 25);
  assert.match(svg, /^<svg class="barcode-bars"/);
  assert.match(svg, /style="width:80mm;height:25mm"/);
  assert.match(svg, /viewBox="0 0 \d+ 100"/);
  assert.match(svg, /preserveAspectRatio="none"/);
  assert.match(svg, /aria-label="A&amp;B&quot;&lt;"/);
  assert.match(svg, /<rect x="0" y="0" width="2" height="100"\/>/);
  assert.equal((svg.match(/<rect /g) || []).length, encodeCode128B('A&B"<').bars.length);
  assert.match(svg, /<\/svg>$/);
});
