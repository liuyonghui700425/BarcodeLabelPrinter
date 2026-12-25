import { escapeHtml } from "./util.js";

/**
 * Code 128 bar/space module widths, indexed by symbol value.
 * The final entry (value 106) is the stop pattern and has seven elements.
 */
export const CODE128_PATTERNS = Object.freeze([
  "212222", "222122", "222221", "121223", "121322", "131222", "122213", "122312",
  "132212", "221213", "221312", "231212", "112232", "122132", "122231", "113222",
  "123122", "123221", "223211", "221132", "221231", "213212", "223112", "312131",
  "311222", "321122", "321221", "312212", "322112", "322211", "212123", "212321",
  "232121", "111323", "131123", "131321", "112313", "132113", "132311", "211313",
  "231113", "231311", "112133", "112331", "132131", "113123", "113321", "133121",
  "313121", "211331", "231131", "213113", "213311", "213131", "311123", "311321",
  "331121", "312113", "312311", "332111", "314111", "221411", "431111", "111224",
  "111422", "121124", "121421", "141122", "141221", "112214", "112412", "122114",
  "122411", "142112", "142211", "241211", "221114", "413111", "241112", "134111",
  "111242", "121142", "121241", "114212", "124112", "124211", "411212", "421112",
  "421211", "212141", "214121", "412121", "111143", "111341", "131141", "114113",
  "114311", "411113", "411311", "113141", "114131", "311141", "411131", "211412",
  "211214", "211232", "2331112",
]);

const START_B = 104;
const STOP = 106;
const CHECKSUM_MODULUS = 103;

export class Code128Error extends Error {
  constructor(code, detail = "") {
    super(code === "EMPTY" ? "Barcode value is empty" : "Code 128B supports ASCII 32-126 only");
    this.name = "Code128Error";
    this.code = code;
    this.detail = detail;
  }
}

/** Values are stored without leading/trailing whitespace, matching the original program. */
export function cleanBarcodeValue(value) {
  return String(value ?? "").trim();
}

export function isEncodable(value) {
  const text = cleanBarcodeValue(value);
  if (!text) return false;
  for (const character of text) {
    const codePoint = character.codePointAt(0);
    if (codePoint < 32 || codePoint > 126) return false;
  }
  return true;
}

/**
 * Encode text with Code Set B. Returns both the symbol values and absolute bar positions.
 * Bars are expressed in modules so callers can render SVG or raster output.
 */
export function encodeCode128B(value) {
  const text = cleanBarcodeValue(value);
  if (!text) throw new Code128Error("EMPTY");
  if (!isEncodable(text)) throw new Code128Error("NON_ASCII", text);

  const symbols = [START_B];
  for (const character of text) symbols.push(character.codePointAt(0) - 32);

  let checksum = START_B;
  for (let index = 1; index < symbols.length; index += 1) {
    checksum += symbols[index] * index;
  }
  checksum %= CHECKSUM_MODULUS;

  const codes = [...symbols, checksum, STOP];
  const bars = [];
  let cursor = 0;
  for (const code of codes) {
    const pattern = CODE128_PATTERNS[code];
    if (!pattern) throw new Error(`Unknown Code 128 symbol ${code}`);
    for (let part = 0; part < pattern.length; part += 1) {
      const width = Number(pattern[part]);
      if (part % 2 === 0) bars.push({ x: cursor, width });
      cursor += width;
    }
  }

  return { text, codes, checksum, bars, totalModules: cursor };
}

/** Render the encoded symbol as an inline SVG. The SVG stretches to the requested label size. */
export function renderCode128Svg(value, widthMm, heightMm, { className = "barcode-bars" } = {}) {
  const encoded = encodeCode128B(value);
  const rects = encoded.bars
    .map((bar) => `<rect x="${bar.x}" y="0" width="${bar.width}" height="100"/>`)
    .join("");
  return (
    `<svg class="${className}" style="width:${Number(widthMm)}mm;height:${Number(heightMm)}mm" ` +
    `viewBox="0 0 ${encoded.totalModules} 100" preserveAspectRatio="none" role="img" ` +
    `aria-label="${escapeHtml(encoded.text)}" focusable="false">${rects}</svg>`
  );
}
