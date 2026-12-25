/**
 * Real-browser end-to-end check for Barcode Label Printer.
 *
 *   npm install
 *   node tests/e2e/run.mjs
 *   node tests/e2e/run.mjs --screenshots docs/screenshots
 *
 * Requires Microsoft Edge or Google Chrome. Override the browser executable
 * with PLAYWRIGHT_BROWSER_PATH (or EDGE_PATH / CHROME_PATH) when needed.
 */

import assert from "node:assert/strict";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { chromium } from "playwright-core";

const ROOT = path.resolve(fileURLToPath(new URL("../..", import.meta.url)));
const ARTIFACTS = path.join(ROOT, "tests", "artifacts");
fs.mkdirSync(ARTIFACTS, { recursive: true });

const screenshotIndex = process.argv.indexOf("--screenshots");
const SCREENSHOT_DIR =
  screenshotIndex >= 0 && process.argv[screenshotIndex + 1]
    ? path.resolve(ROOT, process.argv[screenshotIndex + 1])
    : "";
if (SCREENSHOT_DIR) fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });

function findBrowser() {
  const candidates = [
    process.env.PLAYWRIGHT_BROWSER_PATH,
    process.env.EDGE_PATH,
    process.env.CHROME_PATH,
    "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
    "C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe",
    "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
    "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "/usr/bin/microsoft-edge",
    "/usr/bin/google-chrome",
    "/usr/bin/chromium",
  ].filter(Boolean);
  const found = candidates.find((candidate) => fs.existsSync(candidate));
  if (!found) {
    throw new Error(
      "No Edge/Chrome executable found. Set PLAYWRIGHT_BROWSER_PATH to a Chromium-based browser.",
    );
  }
  return found;
}

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".xlsx": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  ".svg": "image/svg+xml",
  ".png": "image/png",
};

function createStaticServer() {
  return http.createServer((request, response) => {
    try {
      const url = new URL(request.url, "http://127.0.0.1");
      let relative = decodeURIComponent(url.pathname);
      if (relative === "/") relative = "/index.html";
      const file = path.resolve(ROOT, `.${relative}`);
      const fromRoot = path.relative(ROOT, file);
      if (fromRoot.startsWith("..") || path.isAbsolute(fromRoot)) {
        response.writeHead(403);
        response.end("forbidden");
        return;
      }
      if (!fs.existsSync(file) || fs.statSync(file).isDirectory()) {
        response.writeHead(404);
        response.end("not found");
        return;
      }
      response.writeHead(200, {
        "Content-Type": MIME[path.extname(file).toLowerCase()] || "application/octet-stream",
        "Cache-Control": "no-store",
      });
      fs.createReadStream(file).pipe(response);
    } catch (error) {
      response.writeHead(500);
      response.end(String(error));
    }
  });
}

async function closeToasts(page) {
  const buttons = await page.locator(".toast-close").all();
  for (const button of buttons) {
    await button.click({ timeout: 1000 }).catch(() => {});
  }
  await page.waitForTimeout(260);
}

async function setRange(page, selector, value) {
  await page.locator(selector).evaluate((element, nextValue) => {
    element.value = String(nextValue);
    element.dispatchEvent(new Event("input", { bubbles: true }));
  }, value);
  await page.waitForTimeout(60);
}

function log(step) {
  console.log(`  ✓ ${step}`);
}

const server = createStaticServer();
await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
const baseUrl = `http://127.0.0.1:${server.address().port}/`;
let browser;

try {
  browser = await chromium.launch({
    executablePath: findBrowser(),
    headless: true,
    args: ["--no-first-run", "--no-default-browser-check", "--disable-extensions"],
  });
  const context = await browser.newContext({
    viewport: { width: 1440, height: 1000 },
    locale: "en-US",
    colorScheme: "light",
    deviceScaleFactor: 1,
  });
  const page = await context.newPage();
  const pageErrors = [];
  page.on("pageerror", (error) => pageErrors.push(`pageerror: ${error.message}`));
  page.on("console", (message) => {
    if (message.type() === "error") pageErrors.push(`console: ${message.text()}`);
  });

  console.log("Initial load and empty state");
  await page.goto(`${baseUrl}?lang=en`, { waitUntil: "networkidle" });
  assert.equal(await page.title(), "Barcode Label Printer");
  assert.equal((await page.locator("h1").first().textContent()).trim(), "Barcode Label Printer");
  assert.equal(await page.locator(".paper-option").count(), 4);
  assert.equal(
    await page.locator('.paper-option[data-paper="4x6"]').getAttribute("aria-checked"),
    "true",
  );
  assert.equal(await page.locator("#open-preview").isDisabled(), true);
  assert.equal(await page.locator("#clear-list").isDisabled(), true);
  assert.match(await page.locator("#list-count").textContent(), /Waiting for barcodes/);
  assert.equal((await page.locator("#stat-labels").textContent()).trim(), "—");
  assert.equal(await page.locator("#list-empty").isVisible(), true);
  assert.deepEqual(
    await page.locator(".language-button").allTextContents(),
    ["中文", "English", "Deutsch"],
  );
  assert.equal(
    await page.locator('.language-button[data-locale="en"]').getAttribute("aria-pressed"),
    "true",
  );
  log("empty state, default paper and disabled actions");

  await page.locator("#help-button").click();
  await page.locator("#help-dialog").waitFor({ state: "visible" });
  assert.equal((await page.locator("#help-title").textContent()).trim(), "How it works");
  assert.equal(await page.locator(".help-item").count(), 5);
  await page.keyboard.press("Escape");
  await page.waitForFunction(() => !document.querySelector("#help-dialog").open);
  log("help dialog opens and closes with Escape");

  assert.match(await page.locator(".brand-copy p").textContent(), /Portable, no installation/);
  await page.locator("#open-about").click();
  await page.locator("#about-dialog").waitFor({ state: "visible" });
  assert.equal((await page.locator("#about-title").textContent()).trim(), "About this software");
  const aboutText = await page.locator("#about-dialog").innerText();
  assert.match(aboutText, /© 2026 Liu Yonghui · MIT License/);
  assert.match(aboutText, /Portable · no installation/);
  assert.match(aboutText, /No installer, administrator rights, Python, Node\.js or database is required/);
  assert.match(aboutText, /THIRD_PARTY_NOTICES\.md/);
  assert.match(aboutText, /MIT open-source licence/);
  assert.match(aboutText, /including commercially/);
  assert.match(aboutText, /full text is in LICENSE\.md/);
  assert.equal(
    await page.locator("#about-dialog .about-source a").getAttribute("href"),
    "https://github.com/liuyonghui700425/BarcodeLabelPrinter",
  );
  if (SCREENSHOT_DIR) {
    await page.waitForTimeout(120);
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, "about-en.png") });
  }
  await page.locator("#about-dialog [data-about-close]").click();
  await page.waitForFunction(() => !document.querySelector("#about-dialog").open);
  log("About dialog shows Liu Yonghui copyright, green portable use, MIT licence and source link");

  console.log("Direct input, validation and row editing");
  await page.locator("#direct-values").fill("HW-1001-001\nHW-1002-010\nHW-1003-004");
  await page.locator("#direct-quantity").fill("2");
  await page.locator("#direct-values").press("Enter");
  assert.equal(await page.locator("#list-body tr").count(), 3);
  assert.equal(await page.locator("#direct-values").inputValue(), "");
  assert.equal((await page.locator("#list-count").textContent()).trim(), "3 records · 6 labels");
  assert.equal((await page.locator("#stat-labels").textContent()).trim(), "6");
  assert.equal((await page.locator("#stat-pages").textContent()).trim(), "2");
  assert.equal((await page.locator("#stat-per-page").textContent()).trim(), "4");
  assert.equal(await page.locator("#open-preview").isEnabled(), true);
  assert.equal(await page.locator("#clear-list").isEnabled(), true);
  log("Enter adds three values with quantity 2; live totals are 6 labels / 2 pages");

  await page.locator("#direct-qty-minus").click();
  assert.equal(await page.locator("#direct-quantity").inputValue(), "1");
  await page.locator("#direct-qty-plus").click();
  await page.locator("#direct-qty-plus").click();
  assert.equal(await page.locator("#direct-quantity").inputValue(), "3");
  await page.locator("#direct-quantity").fill("2");
  await page.locator("#direct-quantity").press("Tab");
  log("direct quantity stepper and clamping");

  await page.locator("#direct-values").fill("BAD-中文");
  await page.locator("#direct-values").press("Enter");
  assert.equal(await page.locator("#list-body tr").count(), 3);
  const invalidBatchToast = page.locator(".toast-error .toast-message").last();
  await invalidBatchToast.waitFor({ state: "visible" });
  assert.match(await invalidBatchToast.textContent(), /Nothing added: 1 value/);
  assert.equal(await page.locator("#direct-values").inputValue(), "BAD-中文");
  await page.locator("#direct-values").fill("");
  log("non-ASCII direct input is rejected without losing the text");

  const firstRow = page.locator("#list-body tr").first();
  await firstRow.locator(".row-value").fill("BAD-中文");
  assert.match(await firstRow.getAttribute("class"), /is-invalid/);
  assert.equal(await firstRow.locator(".row-value").getAttribute("aria-invalid"), "true");
  assert.match(await firstRow.locator(".row-error").textContent(), /Only ASCII 32–126/);
  assert.equal(await page.locator("#open-preview").isDisabled(), true);
  await firstRow.locator(".row-value").fill("HW-1001-001");
  assert.doesNotMatch(await firstRow.getAttribute("class"), /is-invalid/);
  await firstRow.locator(".row-value").press("Tab");
  assert.equal(await page.locator("#open-preview").isEnabled(), true);
  log("editing a row to invalid text flags it and blocks preview; fixing it re-enables");

  const firstQuantity = firstRow.locator(".row-qty");
  await firstQuantity.fill("3");
  await firstQuantity.press("Tab");
  assert.equal((await page.locator("#stat-labels").textContent()).trim(), "7");
  assert.equal((await page.locator("#list-count").textContent()).trim(), "3 records · 7 labels");
  await firstQuantity.fill("0");
  assert.match(await firstRow.getAttribute("class"), /is-invalid/);
  assert.match(await firstRow.locator(".row-error").textContent(), /Quantity must be 1–999/);
  assert.equal(await page.locator("#open-preview").isDisabled(), true);
  await firstQuantity.fill("2");
  await firstQuantity.press("Tab");
  assert.equal((await page.locator("#stat-labels").textContent()).trim(), "6");
  assert.equal(await page.locator("#open-preview").isEnabled(), true);
  log("quantity edits update totals; zero is rejected and restores cleanly");

  await page.locator("#direct-values").fill("TEMP-DELETE");
  await page.locator("#direct-quantity").fill("1");
  await page.locator("#direct-values").press("Enter");
  assert.equal(await page.locator("#list-body tr").count(), 4);
  assert.equal((await page.locator("#stat-labels").textContent()).trim(), "7");
  await page.locator("#list-body .row-delete").last().click();
  assert.equal(await page.locator("#list-body tr").count(), 3);
  assert.equal((await page.locator("#stat-labels").textContent()).trim(), "6");
  log("a temporary row can be deleted");

  console.log("Excel import in the real browser");
  await page.locator("#tab-excel").click();
  assert.equal(await page.locator("#panel-excel").isVisible(), true);
  assert.equal(await page.locator("#panel-direct").isVisible(), false);
  await page
    .locator("#excel-file")
    .setInputFiles(path.join(ROOT, "BarcodeLabelPrinter-demo.xlsx"));
  await page.locator("#excel-options").waitFor({ state: "visible" });
  assert.equal(await page.locator("#excel-file-name").textContent(), "BarcodeLabelPrinter-demo.xlsx");
  assert.deepEqual(await page.locator("#excel-sheet option").allTextContents(), [
    "Hardware labels",
    "Padded numbers",
  ]);
  assert.deepEqual(await page.locator("#excel-column option").allTextContents(), [
    "A · Barcode",
    "B · Description",
    "C · Location",
  ]);
  const previewBeforeImport = await page.locator("#excel-preview").innerText();
  assert.match(previewBeforeImport, /12 non-empty value\(s\), 12 ready to import/);
  assert.match(previewBeforeImport, /HW-1001-001/);
  assert.equal(await page.locator("#excel-import").isEnabled(), true);
  log("SheetJS is loaded locally and the workbook preview lists sheets and columns");

  await page.locator("#excel-sheet").selectOption("1");
  assert.match(await page.locator("#excel-column option").first().textContent(), /Barcode \(10 digits\)/);
  const paddedPreview = await page.locator("#excel-preview").innerText();
  assert.match(paddedPreview, /0000000123/);
  assert.match(paddedPreview, /0000000045/);
  await page.locator("#excel-sheet").selectOption("0");
  assert.match(await page.locator("#excel-preview").innerText(), /12 ready to import/);
  log("formatted numeric cells keep leading zeros in the browser preview");

  await page.locator("#excel-import").click();
  assert.equal(await page.locator("#list-body tr").count(), 15);
  assert.equal((await page.locator("#list-count").textContent()).trim(), "15 records · 18 labels");
  assert.equal((await page.locator("#stat-labels").textContent()).trim(), "18");
  assert.equal((await page.locator("#stat-pages").textContent()).trim(), "5");
  assert.match(await page.locator(".toast-message").last().textContent(), /Imported 12 value/);
  log("importing the selected column adds 12 rows; totals become 15 records / 18 labels");

  await closeToasts(page);
  if (SCREENSHOT_DIR) {
    await page.setViewportSize({ width: 1440, height: 1120 });
    await page.waitForTimeout(160);
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, "excel-en.png") });
    await page.locator('.language-button[data-locale="zh"]').click();
    await page.waitForTimeout(220);
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, "excel-zh.png") });
    await page.locator('.language-button[data-locale="en"]').click();
    await page.waitForTimeout(220);
    await page.setViewportSize({ width: 1440, height: 1000 });
    await page.waitForTimeout(160);
  }

  await page.locator("#tab-direct").click();
  await page.locator("#direct-quantity").fill("2");
  await page.locator("#direct-quantity").press("Tab");
  await closeToasts(page);
  assert.equal(await page.locator(".wysiwyg-tip").isVisible(), true);
  assert.match(await page.locator(".wysiwyg-tip").innerText(), /What you see is what you print/);
  assert.equal(await page.locator(".right-column .wysiwyg-tip").count(), 1);
  assert.equal(await page.locator(".left-column .wysiwyg-tip").count(), 0);
  assert.equal(
    await page.locator(".row-delete").first().evaluate((element) => getComputedStyle(element).color),
    "rgb(192, 0, 0)",
  );
  if (SCREENSHOT_DIR) {
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, "app-en.png") });
    await page.locator('.language-button[data-locale="de"]').click();
    await page.waitForTimeout(220);
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, "app-de.png") });
    await page.locator('.language-button[data-locale="en"]').click();
    await page.waitForTimeout(220);
  }
  const desktopViewport = await page.evaluate(() => ({
    height: window.innerHeight,
    scrollHeight: document.documentElement.scrollHeight,
  }));
  assert.ok(
    desktopViewport.scrollHeight <= desktopViewport.height + 1,
    `no page scrollbar at 1440x1000 (content ${desktopViewport.scrollHeight}, viewport ${desktopViewport.height})`,
  );
  log("English application and Excel screenshots captured");

  console.log("Print setup");
  await page.locator('.paper-option[data-paper="a4"]').click();
  assert.equal(
    await page.locator('.paper-option[data-paper="a4"]').getAttribute("aria-checked"),
    "true",
  );
  assert.equal((await page.locator("#stat-per-page").textContent()).trim(), "14");
  assert.equal((await page.locator("#stat-pages").textContent()).trim(), "2");
  assert.equal(await page.locator('#settings-form [name="width"]').getAttribute("max"), "197");
  assert.equal(await page.locator('#settings-form [name="fontSize"]').getAttribute("max"), "120");
  log("A4 portrait gives 2 × 7 = 14 labels per page and 2 pages");

  const widthInput = page.locator('#settings-form [name="width"]');
  await widthInput.fill("500");
  await widthInput.press("Tab");
  assert.equal(await widthInput.inputValue(), "197");
  assert.equal((await page.locator("#stat-per-page").textContent()).trim(), "7");
  assert.equal((await page.locator("#stat-pages").textContent()).trim(), "3");
  await widthInput.fill("80");
  await widthInput.press("Tab");
  assert.equal((await page.locator("#stat-per-page").textContent()).trim(), "14");
  log("width input is clamped to the A4 limit and restores");

  const fontInput = page.locator('#settings-form [name="fontSize"]');
  await fontInput.fill("30");
  await fontInput.press("Tab");
  assert.equal((await page.locator("#stat-per-page").textContent()).trim(), "12");
  assert.ok(
    Math.abs(Number(await page.locator('#settings-form [name="height"]').getAttribute("max")) - 275.3) < 0.01,
  );
  await fontInput.fill("10");
  await fontInput.press("Tab");
  assert.equal((await page.locator("#stat-per-page").textContent()).trim(), "14");
  log("larger caption text dynamically shrinks the height limit and row count");

  const borderInput = page.locator('#settings-form [name="border"]');
  // The real control is the visible switch inside its label; click the same way a user does.
  await page.locator(".switch-field").click();
  assert.equal(await borderInput.isChecked(), true);
  assert.equal((await page.locator("#stat-per-page").textContent()).trim(), "14");
  await page.locator(".switch-field").click();
  assert.equal(await borderInput.isChecked(), false);
  log("border toggle updates the live layout");

  console.log("Interactive print preview");
  await page.locator("#open-preview").click();
  await page.locator("#preview-dialog").waitFor({ state: "visible" });
  assert.equal(await page.locator("#preview-dialog").evaluate((dialog) => dialog.open), true);
  const previewSummary = await page.locator("#preview-dialog [data-summary]").textContent();
  assert.match(previewSummary, /A4 portrait/);
  assert.match(previewSummary, /18 labels · 2 pages · 2 columns × 7 rows/);
  assert.equal(await page.locator("#preview-dialog .preview-drag-hint").isVisible(), true);
  assert.match(
    await page.locator("#preview-dialog .preview-drag-hint").textContent(),
    /Drag the sliders to adjust position, size and text/,
  );
  assert.ok((await page.locator("#preview-dialog .barcode-paper-tick.is-minor").count()) > 0);
  assert.equal(await page.locator("#preview-dialog .barcode-paper-frame").count(), 2);
  assert.equal(await page.locator("#preview-dialog .barcode-print-page").count(), 2);
  assert.equal(await page.locator("#preview-dialog .barcode-label").count(), 18);
  assert.equal(await page.locator("#preview-dialog .barcode-bars").count(), 18);
  assert.deepEqual(
    await page.locator("#preview-dialog .barcode-page-number").allTextContents(),
    ["1/2", "2/2"],
  );
  assert.equal(
    await page.locator("#preview-dialog .barcode-paper-frame").first().locator(".barcode-paper-tick-x b").last().textContent(),
    "210",
  );
  assert.equal(
    await page.locator("#preview-dialog .barcode-paper-frame").first().locator(".barcode-paper-tick-y b").last().textContent(),
    "290",
  );
  log("modal preview shows two A4 pages, all 18 labels and 10 mm rulers");

  const zoomSelect = page.locator("#preview-dialog [data-a4-zoom]");
  const fitZoom = Number(
    await page.locator("#preview-dialog .barcode-paper-frame").first().evaluate((frame) => frame.style.zoom),
  );
  assert.ok(fitZoom > 0.05 && fitZoom <= 1);
  await zoomSelect.selectOption("actual");
  await page.waitForTimeout(100);
  assert.equal(
    await page.locator("#preview-dialog .barcode-paper-frame").first().evaluate((frame) => frame.style.zoom),
    "1",
  );
  await zoomSelect.selectOption("fit");
  await page.waitForTimeout(100);
  assert.ok(
    Number(
      await page.locator("#preview-dialog .barcode-paper-frame").first().evaluate((frame) => frame.style.zoom),
    ) < 1,
  );
  log(`A4 fit zoom (${fitZoom.toFixed(2)}) and actual-size 100% both work`);

  const previewPaper = page.locator("#preview-dialog [data-preview-paper]");
  assert.equal(await previewPaper.inputValue(), "a4");
  await previewPaper.selectOption("4x8");
  await page.waitForFunction(
    () => document.querySelector("#preview-dialog")?.open && document.querySelector("#preview-dialog [data-preview-paper]")?.value === "4x8",
  );
  assert.equal(await page.locator('.paper-option[data-paper="4x8"]').getAttribute("aria-checked"), "true");
  assert.match(await page.locator("#preview-dialog [data-summary]").textContent(), /4×8 labels/);
  assert.equal(await page.locator("#preview-dialog [data-a4-zoom]").count(), 0);
  assert.equal(await page.locator('#preview-dialog [data-control="width"]').getAttribute("max"), "94");
  await page.locator("#preview-dialog [data-preview-paper]").selectOption("a4");
  await page.waitForFunction(
    () => document.querySelector("#preview-dialog")?.open && document.querySelector("#preview-dialog [data-preview-paper]")?.value === "a4" && Boolean(document.querySelector("#preview-dialog [data-a4-zoom]")),
  );
  assert.equal(await page.locator('.paper-option[data-paper="a4"]').getAttribute("aria-checked"), "true");
  assert.match(await page.locator("#preview-dialog [data-summary]").textContent(), /A4 portrait · 18 labels · 2 pages/);
  assert.ok((await page.locator("#preview-dialog [data-a4-zoom]").count()) === 1);
  log("paper can be switched from the preview header and the preview reopens on the new stock");

  await setRange(page, '#preview-dialog [data-control="offsetX"]', 5);
  assert.equal(await page.locator('#preview-dialog [data-value="offsetX"]').textContent(), "5 mm");
  assert.match(
    await page
      .locator('#preview-dialog [data-control="offsetX"]')
      .evaluate((element) => element.style.getPropertyValue("--range-fill")),
    /^\d+(\.\d+)?%$/,
  );
  assert.equal(
    await page.locator("#preview-dialog .barcode-print-page").first().evaluate((el) => el.style.getPropertyValue("--offset-x")),
    "5mm",
  );
  await page.locator("#preview-dialog [data-reset]").click();
  assert.equal(await page.locator('#preview-dialog [data-value="offsetX"]').textContent(), "0 mm");
  log("horizontal offset slider updates the preview variables and reset restores 0");

  await setRange(page, '#preview-dialog [data-control="width"]', 70);
  assert.equal(await page.locator('#preview-dialog [data-value="width"]').textContent(), "70 mm");
  assert.equal(await widthInput.inputValue(), "70");
  assert.match(
    await page.locator("#preview-dialog .barcode-bars").first().getAttribute("style"),
    /width:70mm/,
  );
  await page.locator("#preview-dialog [data-reset]").click();
  assert.equal(await widthInput.inputValue(), "80");
  log("preview width slider syncs back to the settings form; reset restores the original");

  await setRange(page, '#preview-dialog [data-control="height"]', 30);
  assert.equal(await page.locator('#preview-dialog [data-value="height"]').textContent(), "30 mm");
  assert.match(
    await page.locator('#preview-dialog [data-control="height"]').evaluate((element) => element.style.getPropertyValue("--range-fill")),
    /^\d+(\.\d+)?%$/,
  );
  assert.match(
    await page.locator("#preview-dialog .barcode-bars").first().getAttribute("style"),
    /height:30mm/,
  );
  await page.locator("#preview-dialog [data-reset]").click();
  assert.equal(await page.locator('#preview-dialog [data-value="height"]').textContent(), "25 mm");
  log("vertical barcode-height slider resizes the bars and resets");

  await setRange(page, '#preview-dialog [data-control="fontSize"]', 20);
  assert.equal(await page.locator('#preview-dialog [data-value="fontSize"]').textContent(), "20 pt");
  assert.match(
    await page.locator("#preview-dialog .barcode-text").first().getAttribute("style"),
    /font-size:20pt/,
  );
  await page.locator("#preview-dialog [data-reset]").click();
  assert.equal(await page.locator('#preview-dialog [data-value="fontSize"]').textContent(), "10 pt");
  log("caption font-size slider changes the labels live and resets");

  const offsetYOutputBefore = await page.locator('#preview-dialog [data-value="offsetY"]').textContent();
  assert.equal(offsetYOutputBefore, "0 mm");
  assert.equal(
    await page.locator('#preview-dialog [data-control="offsetY"]').evaluate((element) => element.style.getPropertyValue("--range-fill")),
    "50.0%",
  );
  await setRange(page, '#preview-dialog [data-control="offsetY"]', 60);
  assert.equal(await page.locator('#preview-dialog [data-value="offsetY"]').textContent(), "60 mm");
  assert.equal(
    await page.locator('#preview-dialog [data-control="offsetY"]').evaluate((element) => element.style.getPropertyValue("--range-fill")),
    "60.1%",
  );
  assert.equal(
    await page.locator("#preview-dialog .barcode-print-page").first().evaluate((el) => el.style.getPropertyValue("--offset-y")),
    "60mm",
  );
  assert.match(await page.locator("#preview-dialog [data-summary]").textContent(), /2 columns × 6 rows/);
  await page.locator("#preview-dialog [data-reset]").click();
  assert.match(await page.locator("#preview-dialog [data-summary]").textContent(), /2 columns × 7 rows/);
  log("vertical offset slider shifts labels and repaginates A4 correctly; reset restores");

  await setRange(page, '#preview-dialog [data-control="offsetX"]', 150);
  await page.locator("#preview-dialog [data-warning]").waitFor({ state: "visible" });
  await page.locator("#preview-dialog [data-reset]").click();
  await page.locator("#preview-dialog [data-warning]").waitFor({ state: "hidden" });
  log("overflow warning appears when labels leave the printable area");

  if (SCREENSHOT_DIR) {
    await closeToasts(page);
    await page.waitForTimeout(160);
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, "preview-en.png") });
  }
  log("English preview screenshot captured");

  await setRange(page, '#preview-dialog [data-control="width"]', 70);
  await page.keyboard.press("Escape");
  await page.waitForFunction(() => !document.querySelector("#preview-dialog").open);
  assert.equal(await widthInput.inputValue(), "70");
  assert.equal((await page.locator("#stat-per-page").textContent()).trim(), "14");
  log("closing the preview keeps adjusted width in the settings form");

  await page.locator("#open-preview").click();
  await page.locator("#preview-dialog").waitFor({ state: "visible" });
  assert.equal(await page.locator('#preview-dialog [data-control="width"]').inputValue(), "70");
  log("reopening starts from the adjusted width");

  await page.evaluate(() => {
    window.__printCalls = 0;
    window.__printSnapshot = null;
    const printObserver = new MutationObserver((mutations) => {
      for (const mutation of mutations) {
        for (const node of mutation.addedNodes) {
          if (node.nodeType !== Node.ELEMENT_NODE || node.tagName !== "IFRAME") continue;
          const printWindow = node.contentWindow;
          if (!printWindow) continue;
          Object.defineProperty(printWindow, "print", {
            configurable: true,
            value() {
              window.__printCalls += 1;
              const doc = printWindow.document;
              window.__printSnapshot = {
                title: doc.title,
                pages: doc.querySelectorAll(".barcode-print-page").length,
                labels: doc.querySelectorAll(".barcode-label").length,
                firstValue: doc.querySelector(".barcode-label .barcode-text span")?.textContent || "",
                pageHeight: doc.querySelector(".barcode-print-page")?.getBoundingClientRect().height || 0,
                pageStyle: doc.querySelector(".barcode-print-page")?.getAttribute("style") || "",
                html: "<!doctype html>" + doc.documentElement.outerHTML,
              };
              printWindow.dispatchEvent(new Event("afterprint"));
            },
          });
        }
      }
    });
    printObserver.observe(document.body, { childList: true });
    window.__printObserver = printObserver;
  });

  await page.locator("#preview-dialog [data-print]").click();
  await page.waitForFunction(() => window.__printCalls === 1);
  const snapshot = await page.evaluate(() => window.__printSnapshot);
  assert.equal(snapshot.title, "Barcode Labels");
  assert.equal(snapshot.pages, 2);
  assert.equal(snapshot.labels, 18);
  assert.equal(snapshot.firstValue, "HW-1001-001");
  assert.equal(snapshot.pageHeight > 0, true);
  assert.match(snapshot.html, /@page\{size:A4 portrait;margin:2mm\}/);
  assert.match(snapshot.html, /--offset-x:0mm;--offset-y:0mm/);
  assert.doesNotMatch(snapshot.html, /barcode-paper-frame|barcode-paper-tick/);
  assert.equal(await page.locator("#preview-dialog").evaluate((dialog) => dialog.open), false);
  fs.writeFileSync(path.join(ARTIFACTS, "print-a4.html"), snapshot.html);
  log("Print sends a self-contained two-page A4 document through the print iframe");

  const pdfPage = await context.newPage();
  await pdfPage.setContent(snapshot.html, { waitUntil: "load" });
  await pdfPage.evaluate(() => document.fonts.ready);
  await pdfPage.pdf({
    path: path.join(ARTIFACTS, "print-a4.pdf"),
    printBackground: true,
    preferCSSPageSize: true,
  });
  await pdfPage.close();
  log("PDF artifact rendered from the exact document sent to print");

  await page.waitForTimeout(350);
  console.log("Language and persistence");
  await page.locator('.language-button[data-locale="zh"]').click();
  assert.equal((await page.locator("h1").first().textContent()).trim(), "条码标签打印");
  assert.equal(await page.locator("#add-direct").innerText(), "添加到列表");
  assert.equal(await page.locator("#open-preview").innerText(), "预览并打印");
  assert.match(await page.locator(".wysiwyg-tip").innerText(), /所见即所得/);
  assert.match(await page.locator(".wysiwyg-tip").innerText(), /左右位置、上下位置、宽度、高度和文字大小/);
  assert.match(await page.locator(".brand-copy p").textContent(), /绿色免安装/);
  await page.locator("#open-about").click();
  await page.locator("#about-dialog").waitFor({ state: "visible" });
  assert.equal((await page.locator("#about-title").textContent()).trim(), "关于本软件");
  assert.match(await page.locator("#about-dialog").innerText(), /© 2026 Liu Yonghui · MIT License/);
  assert.match(await page.locator("#about-dialog").innerText(), /绿色便携 · 无需安装/);
  assert.match(await page.locator("#about-dialog").innerText(), /MIT 开源许可/);
  await page.locator("#about-dialog [data-about-close]").click();
  await page.waitForFunction(() => !document.querySelector("#about-dialog").open);
  assert.match(await page.locator("#list-count").textContent(), /15 条记录 · 18 个标签/);
  assert.equal(await page.locator("html").getAttribute("lang"), "zh-CN");
  assert.equal(await page.evaluate(() => localStorage.getItem("blp.lang")), "zh");
  assert.equal(
    await page.locator('.language-button[data-locale="zh"]').getAttribute("aria-pressed"),
    "true",
  );
  assert.equal(
    await page.locator('.language-button[data-locale="en"]').getAttribute("aria-pressed"),
    "false",
  );
  log("switching the interface to Chinese updates static and dynamic text");

  await closeToasts(page);
  if (SCREENSHOT_DIR) {
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, "app-zh.png") });
  }

  await page.locator("#open-preview").click();
  await page.locator("#preview-dialog").waitFor({ state: "visible" });
  const chineseSummary = await page.locator("#preview-dialog [data-summary]").textContent();
  assert.match(chineseSummary, /18 个标签 · 2 页 · 2 列 × 7 行/);
  assert.equal((await page.locator("#preview-dialog h2").textContent()).trim(), "打印预览");
  assert.match(
    await page.locator("#preview-dialog .preview-drag-hint").textContent(),
    /拖动滑块可调整位置、尺寸和字号/,
  );
  await page.waitForTimeout(180);
  if (SCREENSHOT_DIR) {
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, "preview-zh.png") });
  }
  await page.keyboard.press("Escape");
  await page.waitForFunction(() => !document.querySelector("#preview-dialog").open);
  log("Chinese preview screenshot captured");

  await page.waitForTimeout(500);
  await page.goto(baseUrl, { waitUntil: "networkidle" });
  assert.equal((await page.locator("h1").first().textContent()).trim(), "条码标签打印");
  assert.equal(
    await page.locator('.language-button[data-locale="zh"]').getAttribute("aria-pressed"),
    "true",
  );
  assert.equal(await page.locator("#list-body tr").count(), 15);
  assert.equal((await page.locator("#stat-labels").textContent()).trim(), "18");
  assert.equal(
    await page.locator('.paper-option[data-paper="a4"]').getAttribute("aria-checked"),
    "true",
  );
  assert.equal(await page.locator('#settings-form [name="width"]').inputValue(), "70");
  log("a fresh navigation restores 15 rows, the adjusted A4 width and Chinese from the local draft");

  const toastText = await page.locator(".toast-message").first().textContent();
  assert.match(toastText, /恢复上次的打印草稿/);
  log("draft-restored notice is shown");

  console.log("Clear list");
  page.once("dialog", async (dialog) => {
    assert.equal(dialog.type(), "confirm");
    await dialog.accept();
  });
  await page.locator("#clear-list").click();
  await page.waitForTimeout(550);
  assert.equal(await page.locator("#list-body tr").count(), 0);
  assert.equal(await page.locator("#list-empty").isVisible(), true);
  assert.equal(await page.locator("#open-preview").isDisabled(), true);
  assert.equal(await page.locator("#stat-labels").textContent(), "—");
  const savedDraft = await page.evaluate(() => JSON.parse(localStorage.getItem("blp.draft.v1")));
  assert.equal(savedDraft.items.length, 0);
  assert.equal(savedDraft.settings.paper, "a4");
  log("confirmed clear empties the list and the saved draft, keeping settings");

  assert.deepEqual(pageErrors, [], `Browser errors: ${pageErrors.join(" | ")}`);
  console.log("\nAll end-to-end checks passed.");
  console.log(`Print artifact: ${path.join(ARTIFACTS, "print-a4.pdf")}`);
  if (SCREENSHOT_DIR) console.log(`Screenshots: ${SCREENSHOT_DIR}`);
} catch (error) {
  console.error("\nE2E FAILED:", error);
  process.exitCode = 1;
} finally {
  await browser?.close().catch(() => {});
  await new Promise((resolve) => server.close(resolve));
}
