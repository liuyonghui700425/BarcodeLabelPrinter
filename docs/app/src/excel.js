export const MAX_FILE_BYTES = 25 * 1024 * 1024;
export const MAX_SHEET_ROWS = 10000;
export const EXCEL_EXTENSIONS = Object.freeze(["xlsx", "xlsm", "xls"]);

export class ExcelImportError extends Error {
  constructor(code, detail = "") {
    super(code);
    this.name = "ExcelImportError";
    this.code = code;
    this.detail = detail;
  }
}

export function excelExtension(name) {
  const fileName = String(name ?? "");
  const dot = fileName.lastIndexOf(".");
  return dot < 0 ? "" : fileName.slice(dot + 1).toLowerCase();
}

export function validateExcelFile(file) {
  if (!file || !EXCEL_EXTENSIONS.includes(excelExtension(file.name))) {
    throw new ExcelImportError("TYPE");
  }
  if (!file.size) throw new ExcelImportError("EMPTY");
  if (file.size > MAX_FILE_BYTES) throw new ExcelImportError("LARGE");
}

let sheetJsPromise = null;

/** SheetJS is vendored locally and loaded only when an Excel file is first used. */
export function ensureSheetJs(doc = document) {
  if (globalThis.XLSX) return Promise.resolve(globalThis.XLSX);
  if (sheetJsPromise) return sheetJsPromise;
  sheetJsPromise = new Promise((resolve, reject) => {
    const script = doc.createElement("script");
    script.src = new URL("./vendor/xlsx.full.min.js", import.meta.url).href;
    script.async = true;
    script.onload = () => {
      if (globalThis.XLSX) resolve(globalThis.XLSX);
      else reject(new ExcelImportError("READ"));
    };
    script.onerror = () => reject(new ExcelImportError("READ"));
    doc.head.appendChild(script);
  }).catch((error) => {
    sheetJsPromise = null;
    throw error;
  });
  return sheetJsPromise;
}

/**
 * Convert a workbook into plain sheets: trimmed header labels and formatted cell text.
 * This is a pure function so it can be unit-tested with a real SheetJS build in Node.
 */
export function parseWorkbook(XLSX, data) {
  let workbook;
  try {
    workbook = XLSX.read(data, { type: "array", cellDates: false });
  } catch (error) {
    throw new ExcelImportError("READ", error?.message || "");
  }
  if (!workbook?.SheetNames?.length) throw new ExcelImportError("NO_SHEETS");

  const sheets = Array.from(workbook.SheetNames, (name) => {
    const sheet = workbook.Sheets[name];
    let raw = sheet
      ? XLSX.utils.sheet_to_json(sheet, { header: 1, raw: false, defval: "", blankrows: false })
      : [];
    raw = raw.map((row) =>
      Array.isArray(row) ? row.map((cell) => String(cell ?? "").trim()) : [],
    );
    if (!raw.length) return { name, headers: [], rows: [], truncated: false };

    const width = raw.reduce((maximum, row) => Math.max(maximum, row.length), 0);
    const headers = Array.from({ length: width }, (_, index) => {
      const header = raw[0][index];
      return header ? String(header).trim() || `Column ${index + 1}` : `Column ${index + 1}`;
    });
    const dataRows = raw.slice(1, MAX_SHEET_ROWS + 1);
    const rows = [];
    for (const row of dataRows) {
      const normalized = Array.from({ length: width }, (_, index) =>
        index < row.length ? String(row[index] ?? "").trim() : "",
      );
      if (normalized.some(Boolean)) rows.push(normalized);
    }
    return { name, headers, rows, truncated: raw.length - 1 > MAX_SHEET_ROWS };
  });

  return { sheets };
}

/** Excel column letters for friendly column labels (A, B, ... Z, AA, ...). */
export function excelColumnName(index) {
  let number = Math.max(0, Math.trunc(Number(index) || 0)) + 1;
  let name = "";
  while (number > 0) {
    const remainder = (number - 1) % 26;
    name = String.fromCharCode(65 + remainder) + name;
    number = Math.floor((number - 1) / 26);
  }
  return name;
}
