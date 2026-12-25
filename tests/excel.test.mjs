import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";

import {
  ExcelImportError,
  MAX_SHEET_ROWS,
  excelColumnName,
  excelExtension,
  parseWorkbook,
  validateExcelFile,
} from "../src/excel.js";
import { loadSheetJs } from "./load-xlsx.mjs";

const XLSX = loadSheetJs();
const demoPath = new URL("../BarcodeLabelPrinter-demo.xlsx", import.meta.url);
const edgePath = new URL("./fixtures/edge-cases.xlsx", import.meta.url);

test("vendored SheetJS is version 0.20.3 and loads offline", () => {
  assert.equal(XLSX.version, "0.20.3");
  assert.equal(typeof XLSX.read, "function");
  assert.equal(typeof XLSX.utils.sheet_to_json, "function");
});

test("demo workbook exposes sheets, headers and trimmed rows", () => {
  const { sheets } = parseWorkbook(XLSX, fs.readFileSync(demoPath));
  assert.deepEqual(sheets.map((sheet) => sheet.name), ["Hardware labels", "Padded numbers"]);
  assert.deepEqual(sheets[0].headers, ["Barcode", "Description", "Location"]);
  assert.equal(sheets[0].rows.length, 12);
  assert.deepEqual(sheets[0].rows[0], ["HW-1001-001", "Cabinet hinge, 35 mm", "A-01-02"]);
  assert.equal(sheets[0].truncated, false);
  assert.ok(sheets[0].rows.flat().every((value) => typeof value === "string"));
});

test("formatted numeric cells keep leading zeros as displayed in Excel", () => {
  const { sheets } = parseWorkbook(XLSX, fs.readFileSync(demoPath));
  assert.deepEqual(sheets[1].rows, [
    ["0000000123", "Numeric, zero padded"],
    ["0000000045", "Numeric, zero padded"],
    ["9876543210", "Full length"],
  ]);
});

test("blank headers get fallback names and blank rows are omitted", () => {
  const { sheets } = parseWorkbook(XLSX, fs.readFileSync(edgePath));
  const sheet = sheets.find((item) => item.name === "Blank headers");
  assert.deepEqual(sheet.headers, ["Code", "Column 2", "Note"]);
  assert.equal(sheet.rows.length, 3);
  assert.deepEqual(sheet.rows[0], ["EDGE-001", "first", "ok"]);
  assert.deepEqual(sheet.rows[1], ["EDGE-002", "second", "中文说明"]);
});

test("formatted numeric fixture reads as zero-padded strings", () => {
  const { sheets } = parseWorkbook(XLSX, fs.readFileSync(edgePath));
  const sheet = sheets.find((item) => item.name === "Formatted numbers");
  assert.deepEqual(
    sheet.rows.map((row) => row[0]),
    ["0000000007", "0000000042", "1234567890"],
  );
});

test("invalid text is preserved for the caller to filter", () => {
  const { sheets } = parseWorkbook(XLSX, fs.readFileSync(edgePath));
  const sheet = sheets.find((item) => item.name === "Invalid values");
  assert.deepEqual(
    sheet.rows.map((row) => row[0]),
    ["GOOD-1", "中文条码", "SCHÖN", "GOOD-2", "WITH SPACE", "émoji-😀"],
  );
});

test("empty sheets are returned with no headers and no rows", () => {
  const { sheets } = parseWorkbook(XLSX, fs.readFileSync(edgePath));
  const empty = sheets.find((item) => item.name === "Empty sheet");
  assert.deepEqual(empty, { name: "Empty sheet", headers: [], rows: [], truncated: false });
});

test("headers expand to the widest used row", () => {
  const workbook = XLSX.utils.book_new();
  const sheet = XLSX.utils.aoa_to_sheet([
    ["Code", "", "Note"],
    ["A-1", "extra", "x", "wider"],
    ["", "", ""],
    [" B-2 ", "  trimmed  ", "", ""],
  ]);
  XLSX.utils.book_append_sheet(workbook, sheet, "Test");
  const bytes = XLSX.write(workbook, { type: "buffer", bookType: "xlsx" });
  const parsed = parseWorkbook(XLSX, bytes);
  assert.deepEqual(parsed.sheets[0].headers, ["Code", "Column 2", "Note", "Column 4"]);
  assert.deepEqual(parsed.sheets[0].rows, [
    ["A-1", "extra", "x", "wider"],
    ["B-2", "trimmed", "", ""],
  ]);
});

test("large sheets are capped at 10,000 data rows and flagged as truncated", () => {
  const rows = [["Barcode"]];
  for (let index = 0; index < MAX_SHEET_ROWS + 5; index += 1) rows.push([`ROW-${index}`]);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, XLSX.utils.aoa_to_sheet(rows), "Big");
  const bytes = XLSX.write(workbook, { type: "buffer", bookType: "xlsx" });
  const sheet = parseWorkbook(XLSX, bytes).sheets[0];
  assert.equal(sheet.rows.length, MAX_SHEET_ROWS);
  assert.equal(sheet.rows[0][0], "ROW-0");
  assert.equal(sheet.rows.at(-1)[0], `ROW-${MAX_SHEET_ROWS - 1}`);
  assert.equal(sheet.truncated, true);
});

test("workbook errors and empty workbooks use ExcelImportError codes", () => {
  assert.throws(
    () => parseWorkbook({ read: () => { throw new Error("broken zip"); } }, Buffer.from("x")),
    (error) => error instanceof ExcelImportError && error.code === "READ",
  );
  assert.throws(
    () => parseWorkbook({ read: () => ({ SheetNames: [] }) }, Buffer.from("x")),
    (error) => error instanceof ExcelImportError && error.code === "NO_SHEETS",
  );
});

test("file validation rejects wrong types, empty and oversized files", () => {
  assert.equal(excelExtension("Stock.XLSX"), "xlsx");
  assert.equal(excelExtension("no-extension"), "");
  for (const name of ["stock.xlsx", "stock.XLSM", "legacy.xls"]) {
    assert.doesNotThrow(() => validateExcelFile({ name, size: 10 }));
  }
  const rejects = (file, code) =>
    assert.throws(
      () => validateExcelFile(file),
      (error) => error instanceof ExcelImportError && error.code === code,
    );
  rejects({ name: "stock.csv", size: 10 }, "TYPE");
  rejects({ name: "stock.xlsx", size: 0 }, "EMPTY");
  rejects({ name: "stock.xlsx", size: 25 * 1024 * 1024 + 1 }, "LARGE");
  rejects(null, "TYPE");
});

test("Excel column labels follow A..Z, AA..ZZ", () => {
  assert.equal(excelColumnName(0), "A");
  assert.equal(excelColumnName(25), "Z");
  assert.equal(excelColumnName(26), "AA");
  assert.equal(excelColumnName(51), "AZ");
  assert.equal(excelColumnName(701), "ZZ");
  assert.equal(excelColumnName(702), "AAA");
});
