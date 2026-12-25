import { APP_VERSION } from "./version.js";
import { cleanBarcodeValue, isEncodable } from "./code128.js";
import {
  BarcodeLayoutError,
  DEFAULT_SETTINGS,
  MAX_LABELS,
  PAPER_ORDER,
  PAPERS,
  computeGrid,
  computeLayout,
  getFontSizeLimit,
  getHeightLimit,
  getPaper,
  getWidthLimit,
  normalizeSettings,
} from "./layout.js";
import { buildPrintDocument, renderPreviewFrames } from "./markup.js";
import { printHtmlDocument } from "./printing.js";
import { readDraft, readStoredLanguage, writeDraft, writeStoredLanguage } from "./store.js";
import {
  LOCALE_HTML_LANG,
  applyTranslations,
  getLocale,
  hasMessage,
  resolveLocale,
  setLocale,
  t,
} from "./i18n.js";
import { installStaticIcons, renderIcon } from "./icons.js";
import {
  ExcelImportError,
  ensureSheetJs,
  excelColumnName,
  parseWorkbook,
  validateExcelFile,
} from "./excel.js";
import { escapeHtml, formatNumber } from "./util.js";

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

const NUMERIC_SETTING_KEYS = ["width", "height", "gapX", "gapY", "margin", "fontSize"];
const DIRECT_QUANTITY_MIN = 1;
const DIRECT_QUANTITY_MAX = 999;

let storage = null;
try {
  storage = window.localStorage;
} catch {
  storage = null;
}

let storageOk = false;
try {
  if (storage) {
    const probe = "blp.__probe__";
    storage.setItem(probe, "1");
    storage.removeItem(probe);
    storageOk = true;
  }
} catch {
  storageOk = false;
}

let initialLocale = resolveLocale(
  readStoredLanguage(storage),
  navigator.languages?.length ? navigator.languages : [navigator.language],
);
const urlLanguage = new URLSearchParams(window.location.search).get("lang");
if (["zh", "en", "de"].includes(urlLanguage)) initialLocale = urlLanguage;
setLocale(initialLocale);

const restoredDraft = readDraft(storage);
let nextId = 1;
let items = restoredDraft
  ? restoredDraft.items.map((item) => ({ id: nextId++, value: item.value, quantity: item.quantity }))
  : [];
let settings = restoredDraft ? restoredDraft.settings : normalizeSettings(DEFAULT_SETTINGS);

let saveTimer = 0;
let excelWorkbook = null;
let excelToken = 0;
let excelBusy = false;

// ---------------------------------------------------------------------------
// Small helpers
// ---------------------------------------------------------------------------

function normalizeQuantity(value, fallback = 1) {
  const number = Number(value);
  if (!Number.isFinite(number)) return fallback;
  return Math.min(999, Math.max(1, Math.trunc(number)));
}

function layoutErrorMessage(error) {
  if (
    error &&
    (error instanceof BarcodeLayoutError || error.name === "BarcodeLayoutError") &&
    hasMessage(getLocale(), `error.${error.code}`)
  ) {
    let detail = String(error.detail ?? "");
    if (detail.length > 80) detail = `${detail.slice(0, 77)}…`;
    return t(`error.${error.code}`, { value: detail, count: detail, max: MAX_LABELS });
  }
  return t("error.UNEXPECTED", { message: error?.message || String(error) });
}

function excelErrorMessage(error) {
  const map = {
    TYPE: "excel.errorType",
    EMPTY: "excel.errorEmpty",
    LARGE: "excel.errorLarge",
    READ: "excel.errorRead",
    NO_SHEETS: "excel.errorNoSheets",
  };
  if (error instanceof ExcelImportError || error?.name === "ExcelImportError") {
    return t(map[error.code] || "excel.errorRead");
  }
  return t("excel.errorRead");
}

function showToast(message, type = "info", duration = 4600) {
  const region = $("#toast-region");
  const element = document.createElement("div");
  element.className = `toast toast-${type}`;
  element.setAttribute("role", type === "error" ? "alert" : "status");
  const iconName = type === "success" ? "check" : type === "error" ? "warning" : "info";
  element.innerHTML =
    `<span class="toast-icon">${renderIcon(iconName, 17)}</span>` +
    `<span class="toast-message"></span>` +
    `<button type="button" class="toast-close">${renderIcon("x", 14)}</button>`;
  element.querySelector(".toast-message").textContent = message;
  const close = element.querySelector(".toast-close");
  close.setAttribute("aria-label", t("common.dismiss"));
  close.title = t("common.dismiss");
  region.append(element);
  while (region.children.length > 4) region.firstElementChild.remove();
  requestAnimationFrame(() => element.classList.add("is-visible"));

  let timer = window.setTimeout(remove, duration);
  function remove() {
    window.clearTimeout(timer);
    element.classList.remove("is-visible");
    element.classList.add("is-leaving");
    window.setTimeout(() => element.remove(), 220);
  }
  close.addEventListener("click", remove);
}

// ---------------------------------------------------------------------------
// Draft persistence
// ---------------------------------------------------------------------------

function saveNow() {
  window.clearTimeout(saveTimer);
  saveTimer = 0;
  if (!storageOk) return;
  writeDraft(storage, { items, settings });
}

function scheduleSave() {
  if (!storageOk) return;
  window.clearTimeout(saveTimer);
  saveTimer = window.setTimeout(saveNow, 260);
}

// ---------------------------------------------------------------------------
// Print settings
// ---------------------------------------------------------------------------

function updatePaperSelection() {
  for (const button of $$(".paper-option", $("#paper-options"))) {
    const selected = button.dataset.paper === settings.paper;
    button.setAttribute("aria-checked", selected ? "true" : "false");
    button.tabIndex = selected ? 0 : -1;
  }
}

function renderPaperOptions() {
  const container = $("#paper-options");
  container.innerHTML = PAPER_ORDER.map((id) => {
    const paper = PAPERS[id];
    const scale = 30 / Math.max(paper.widthMm, paper.heightMm);
    const width = Math.max(10, Math.round(paper.widthMm * scale));
    const height = Math.max(10, Math.round(paper.heightMm * scale));
    return (
      `<button type="button" class="paper-option" role="radio" aria-checked="false" data-paper="${id}">` +
      `<span class="paper-glyph" aria-hidden="true"><i style="width:${width}px;height:${height}px"></i></span>` +
      `<span class="paper-text"><strong>${escapeHtml(t(`paper.${id}.name`))}</strong>` +
      `<small>${escapeHtml(t(`paper.${id}.dim`))}</small></span></button>`
    );
  }).join("");
  updatePaperSelection();
}

function syncSettingsForm() {
  const form = $("#settings-form");
  for (const key of NUMERIC_SETTING_KEYS) {
    form.elements[key].value = formatNumber(settings[key]);
  }
  form.elements.border.checked = Boolean(settings.border);
  const paper = getPaper(settings.paper);
  form.elements.width.max = String(getWidthLimit(paper, settings.margin));
  form.elements.height.max = String(
    getHeightLimit(paper, settings.margin, settings.fontSize, settings.border, 0),
  );
  form.elements.fontSize.max = String(getFontSizeLimit(paper));
  updatePaperSelection();
}

function readFormSettings() {
  const form = $("#settings-form");
  const raw = { ...settings };
  for (const key of NUMERIC_SETTING_KEYS) {
    const text = form.elements[key].value;
    if (text === "") continue;
    const number = Number(text);
    if (Number.isFinite(number)) raw[key] = number;
  }
  raw.border = form.elements.border.checked;
  raw.paper = settings.paper;
  return raw;
}

function applySettingsFromForm(rewrite) {
  settings = normalizeSettings(readFormSettings());
  if (rewrite) syncSettingsForm();
  updateSummary();
  scheduleSave();
}

function selectPaper(id) {
  if (!PAPER_ORDER.includes(id) || id === settings.paper) return;
  settings = normalizeSettings({ ...settings, paper: id });
  syncSettingsForm();
  updateSummary();
  scheduleSave();
}

function resetSettings() {
  settings = normalizeSettings(DEFAULT_SETTINGS);
  syncSettingsForm();
  updateSummary();
  scheduleSave();
  showToast(t("toast.settingsReset"), "success", 3200);
}

// ---------------------------------------------------------------------------
// Tabs
// ---------------------------------------------------------------------------

function activateTab(name) {
  for (const tab of $$(".tab")) {
    const active = tab.dataset.tab === name;
    tab.classList.toggle("is-active", active);
    tab.setAttribute("aria-selected", active ? "true" : "false");
    tab.tabIndex = active ? 0 : -1;
  }
  $("#panel-direct").hidden = name !== "direct";
  $("#panel-excel").hidden = name !== "excel";
}

// ---------------------------------------------------------------------------
// Direct input
// ---------------------------------------------------------------------------

function setDirectQuantity(value) {
  const input = $("#direct-quantity");
  input.value = String(normalizeQuantity(value, 1));
}

function addDirect() {
  const input = $("#direct-values");
  const quantity = normalizeQuantity($("#direct-quantity").value, 1);
  setDirectQuantity(quantity);
  const lines = input.value
    .split(/\r?\n/)
    .map((value) => value.trim())
    .filter(Boolean);
  if (!lines.length) {
    showToast(t("toast.noInput"), "error", 3600);
    input.focus();
    return;
  }
  const invalid = lines.filter((value) => !isEncodable(value)).length;
  if (invalid) {
    showToast(t("input.invalidBatch", { count: invalid }), "error", 6500);
    input.focus();
    return;
  }
  for (const value of lines) items.push({ id: nextId++, value, quantity });
  input.value = "";
  renderList();
  scheduleSave();
  input.focus();
  showToast(
    t("toast.added", { count: lines.length, quantity, labels: lines.length * quantity }),
    "success",
    3800,
  );
}

// ---------------------------------------------------------------------------
// Excel import (parsed locally with the vendored SheetJS build)
// ---------------------------------------------------------------------------

function currentExcelSheet() {
  if (!excelWorkbook) return null;
  const index = Number($("#excel-sheet").value);
  return Number.isInteger(index) ? excelWorkbook.sheets[index] || null : null;
}

function setExcelBusy(busy) {
  excelBusy = busy;
  $("#excel-drop").disabled = busy;
  $("#excel-loading").hidden = !busy;
  if (busy) {
    $("#excel-options").hidden = true;
    $("#excel-file-chip").hidden = true;
  }
}

function clearExcel({ incrementToken = true } = {}) {
  if (incrementToken) excelToken += 1;
  excelWorkbook = null;
  excelBusy = false;
  $("#excel-file").value = "";
  $("#excel-drop").disabled = false;
  $("#excel-loading").hidden = true;
  $("#excel-file-chip").hidden = true;
  $("#excel-file-name").textContent = "";
  $("#excel-options").hidden = true;
  $("#excel-sheet").replaceChildren();
  $("#excel-column").replaceChildren();
  const preview = $("#excel-preview");
  preview.replaceChildren();
  preview.classList.add("is-empty");
  $("#excel-import").disabled = true;
}

function updateExcelPreview() {
  const preview = $("#excel-preview");
  const importButton = $("#excel-import");
  const sheet = currentExcelSheet();
  const columnSelect = $("#excel-column");
  preview.replaceChildren();
  if (!sheet || columnSelect.value === "" || !sheet.headers.length) {
    preview.classList.add("is-empty");
    preview.textContent = t("excel.columnEmpty");
    importButton.disabled = true;
    return;
  }
  const column = Number(columnSelect.value);
  const rawValues = sheet.rows
    .map((row) => cleanBarcodeValue(row[column]))
    .filter(Boolean);
  const validValues = rawValues.filter((value) => isEncodable(value));
  preview.classList.toggle("is-empty", rawValues.length === 0);

  const summary = document.createElement("span");
  summary.textContent = t("excel.columnSummary", {
    total: rawValues.length,
    valid: validValues.length,
  });
  preview.append(summary);
  if (validValues.length) {
    const sample = document.createElement("span");
    sample.className = "excel-sample";
    sample.textContent = t("excel.sample", {
      samples: validValues.slice(0, 3).join(" · "),
    });
    preview.append(sample);
  }
  if (sheet.truncated) {
    const warning = document.createElement("span");
    warning.className = "excel-warning";
    warning.textContent = t("excel.truncated");
    preview.append(warning);
  }
  importButton.disabled = validValues.length === 0;
}

function updateExcelColumns() {
  const columnSelect = $("#excel-column");
  columnSelect.replaceChildren();
  const sheet = currentExcelSheet();
  if (!sheet || !sheet.headers.length) {
    updateExcelPreview();
    return;
  }
  sheet.headers.forEach((header, index) => {
    const option = document.createElement("option");
    option.value = String(index);
    option.textContent = `${excelColumnName(index)} · ${header}`;
    columnSelect.append(option);
  });
  let selected = 0;
  for (let column = 0; column < sheet.headers.length; column += 1) {
    if (sheet.rows.some((row) => isEncodable(row[column]))) {
      selected = column;
      break;
    }
  }
  columnSelect.value = String(selected);
  updateExcelPreview();
}

function populateExcelSheets() {
  const sheetSelect = $("#excel-sheet");
  sheetSelect.replaceChildren();
  if (!excelWorkbook?.sheets.length) return;
  excelWorkbook.sheets.forEach((sheet, index) => {
    const option = document.createElement("option");
    option.value = String(index);
    option.textContent = sheet.name || `Sheet ${index + 1}`;
    sheetSelect.append(option);
  });
  sheetSelect.value = "0";
  updateExcelColumns();
}

async function handleExcelFile(file) {
  if (!file || excelBusy) return;
  try {
    validateExcelFile(file);
  } catch (error) {
    showToast(excelErrorMessage(error), "error", 5200);
    return;
  }
  const token = ++excelToken;
  excelWorkbook = null;
  setExcelBusy(true);
  $("#excel-file").value = "";
  try {
    const xlsx = await ensureSheetJs();
    const buffer = await file.arrayBuffer();
    if (token !== excelToken) return;
    const parsed = parseWorkbook(xlsx, buffer);
    if (token !== excelToken) return;
    excelWorkbook = parsed;
    $("#excel-file-name").textContent = file.name;
    $("#excel-file-name").title = file.name;
    $("#excel-file-chip").hidden = false;
    populateExcelSheets();
    $("#excel-options").hidden = false;
  } catch (error) {
    if (token !== excelToken) return;
    excelWorkbook = null;
    $("#excel-file-chip").hidden = true;
    $("#excel-options").hidden = true;
    showToast(excelErrorMessage(error), "error", 6500);
  } finally {
    if (token === excelToken) setExcelBusy(false);
  }
}

function importExcelColumn() {
  const sheet = currentExcelSheet();
  const columnSelect = $("#excel-column");
  if (!sheet || columnSelect.value === "") return;
  const column = Number(columnSelect.value);
  const rawValues = sheet.rows
    .map((row) => cleanBarcodeValue(row[column]))
    .filter(Boolean);
  const validValues = rawValues.filter((value) => isEncodable(value));
  const skipped = rawValues.length - validValues.length;
  if (!validValues.length) {
    showToast(t("excel.columnEmpty"), "error", 3600);
    return;
  }
  for (const value of validValues) items.push({ id: nextId++, value, quantity: 1 });
  renderList();
  scheduleSave();
  showToast(
    skipped
      ? t("excel.importedSkipped", { added: validValues.length, skipped })
      : t("excel.imported", { count: validValues.length }),
    skipped ? "info" : "success",
    skipped ? 6000 : 3800,
  );
}

// ---------------------------------------------------------------------------
// Print list
// ---------------------------------------------------------------------------

function itemErrorKey(item) {
  const value = cleanBarcodeValue(item?.value);
  if (!value) return "list.emptyValue";
  if (!isEncodable(value)) return "list.invalidValue";
  const quantity = Number(item?.quantity);
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > 999) return "list.invalidQty";
  return "";
}

function updateRowState(row, item, quantityInputInvalid = false) {
  const key = itemErrorKey(item);
  const errorKey = key || (quantityInputInvalid ? "list.invalidQty" : "");
  const valueInvalid = key === "list.emptyValue" || key === "list.invalidValue";
  const quantityInvalid = key === "list.invalidQty" || quantityInputInvalid;
  const valueInput = $(".row-value", row);
  const quantityInput = $(".row-qty", row);
  const errorElement = $(".row-error", row);
  row.classList.toggle("is-invalid", Boolean(errorKey));
  valueInput.setAttribute("aria-invalid", valueInvalid ? "true" : "false");
  quantityInput.setAttribute("aria-invalid", quantityInvalid ? "true" : "false");
  if (valueInvalid) valueInput.setAttribute("aria-describedby", errorElement.id);
  else valueInput.removeAttribute("aria-describedby");
  if (quantityInvalid) quantityInput.setAttribute("aria-describedby", errorElement.id);
  else quantityInput.removeAttribute("aria-describedby");
  errorElement.textContent = errorKey ? t(errorKey) : "";
  errorElement.hidden = !errorKey;
}

function updateSummary() {
  const body = $("#list-body");
  const records = items.length;
  const labels = items.reduce((sum, item) => {
    const quantity = Number(item.quantity);
    return sum + (Number.isFinite(quantity) && quantity > 0 ? Math.trunc(quantity) : 0);
  }, 0);
  const invalid =
    items.some((item) => itemErrorKey(item)) || Boolean(body.querySelector("tr.is-invalid"));
  const canPreview = records > 0 && !invalid;

  $("#list-count").textContent = records
    ? t("list.summary", { records, labels })
    : t("list.summaryEmpty");
  $("#list-empty").hidden = records > 0;
  $("#list-table-wrap").hidden = records === 0;
  $("#clear-list").disabled = records === 0;
  $("#open-preview").disabled = !canPreview;
  $("#stat-labels").textContent = records ? String(labels) : "—";
  $(".layout-stats").classList.toggle("is-empty", !canPreview);

  if (canPreview) {
    const grid = computeGrid(settings);
    $("#stat-pages").textContent = String(Math.ceil(labels / grid.perPage));
    $("#stat-per-page").textContent = String(grid.perPage);
    $("#stat-pages").title = "";
    $("#stat-per-page").title = "";
  } else {
    $("#stat-pages").textContent = "—";
    $("#stat-per-page").textContent = "—";
  }
}

function renderList() {
  const body = $("#list-body");
  if (!items.length) {
    body.replaceChildren();
    updateSummary();
    return;
  }
  body.innerHTML = items
    .map((item, index) => {
      const errorKey = itemErrorKey(item);
      const number = index + 1;
      const valueLabel = `${t("list.colValue")} ${number}`;
      const quantityLabel = `${t("list.colQty")} ${number}`;
      const deleteLabel = t("list.deleteAria", { index: number });
      return (
        `<tr data-id="${item.id}"${errorKey ? ' class="is-invalid"' : ""}>` +
        `<td class="cell-index">${number}</td>` +
        `<td class="cell-value"><input class="row-value" value="${escapeHtml(item.value)}" ` +
        `spellcheck="false" autocomplete="off" autocapitalize="off" aria-label="${escapeHtml(valueLabel)}" ` +
        `aria-invalid="${errorKey ? "true" : "false"}"` +
        `${errorKey ? ` aria-describedby="row-error-${item.id}"` : ""}>` +
        `<span class="row-error" id="row-error-${item.id}"${errorKey ? "" : " hidden"}>${
          errorKey ? escapeHtml(t(errorKey)) : ""
        }</span></td>` +
        `<td class="cell-qty"><input class="row-qty" type="number" inputmode="numeric" min="1" max="999" step="1" ` +
        `value="${item.quantity}" aria-label="${escapeHtml(quantityLabel)}" aria-invalid="false"></td>` +
        `<td class="cell-actions"><button type="button" class="row-delete" data-action="delete" ` +
        `aria-label="${escapeHtml(deleteLabel)}" title="${escapeHtml(t("list.delete"))}">${renderIcon("trash", 17)}</button></td>` +
        `</tr>`
      );
    })
    .join("");
  updateSummary();
}

function itemRowItem(row) {
  const id = Number(row?.dataset.id);
  return items.find((item) => item.id === id) || null;
}

function handleListInput(event) {
  const row = event.target.closest("tr[data-id]");
  if (!row) return;
  const item = itemRowItem(row);
  if (!item) return;
  if (event.target.classList.contains("row-value")) {
    item.value = event.target.value;
    updateRowState(row, item);
    updateSummary();
    scheduleSave();
  } else if (event.target.classList.contains("row-qty")) {
    const raw = event.target.value;
    const quantity = Number(raw);
    const valid = raw !== "" && Number.isInteger(quantity) && quantity >= 1 && quantity <= 999;
    if (valid) {
      item.quantity = quantity;
      scheduleSave();
    }
    updateRowState(row, item, !valid);
    updateSummary();
  }
}

function handleListChange(event) {
  const row = event.target.closest("tr[data-id]");
  if (!row) return;
  const item = itemRowItem(row);
  if (!item) return;
  if (event.target.classList.contains("row-value")) {
    item.value = cleanBarcodeValue(event.target.value);
    event.target.value = item.value;
    updateRowState(row, item);
    updateSummary();
    scheduleSave();
  } else if (event.target.classList.contains("row-qty")) {
    item.quantity = normalizeQuantity(event.target.value, item.quantity);
    event.target.value = String(item.quantity);
    updateRowState(row, item);
    updateSummary();
    scheduleSave();
  }
}

// ---------------------------------------------------------------------------
// Print preview
// ---------------------------------------------------------------------------

function updateRangeFill(control) {
  const minimum = Number(control.min);
  const maximum = Number(control.max);
  const value = Number(control.value);
  if (!Number.isFinite(minimum) || !Number.isFinite(maximum) || maximum <= minimum) return;
  const fraction = Math.min(1, Math.max(0, (value - minimum) / (maximum - minimum)));
  control.style.setProperty("--range-fill", `${(fraction * 100).toFixed(1)}%`);
}

function previewTemplate(layout, editor) {
  const s = layout.settings;
  const paper = layout.paper;
  const isA4 = paper.isA4;
  const widthMax = getWidthLimit(paper, s.margin);
  const heightMax = getHeightLimit(paper, s.margin, editor.fontSize, s.border, editor.offsetY);
  const valueText = (key) => `${formatNumber(editor[key])} ${key === "fontSize" ? "pt" : "mm"}`;
  const slider = (key, labelKey, min, max, step, extraClass = "") =>
    `<label class="preview-slider${extraClass ? ` ${extraClass}` : ""}">` +
    `<span class="preview-slider-head"><span>${escapeHtml(t(labelKey))}</span>` +
    `<output data-value="${key}">${escapeHtml(valueText(key))}</output></span>` +
    `<input data-control="${key}" type="range" min="${min}" max="${max}" step="${step}" value="${editor[key]}">` +
    `</label>`;
  const paperOptions = PAPER_ORDER.map(
    (id) =>
      `<option value="${id}"${id === paper.id ? " selected" : ""}>${escapeHtml(t(`paper.${id}.name`))}</option>`,
  ).join("");

  return (
    `<div class="preview-shell">` +
    `<header class="preview-header">` +
    `<div class="preview-title-wrap"><span class="preview-title-icon">${renderIcon("printer", 21)}</span>` +
    `<div class="preview-heading-copy"><h2 id="preview-heading">${escapeHtml(t("preview.title"))}</h2>` +
    `<div class="preview-meta"><p data-summary></p>` +
    `<span class="preview-drag-hint">${renderIcon("drag", 13)}<span>${escapeHtml(t("preview.dragHint"))}</span></span>` +
    `</div></div></div>` +
    `<div class="preview-header-tools">` +
    `<span class="preview-warning" data-warning hidden>${renderIcon("warning", 15)}<span>${escapeHtml(t("preview.overflow"))}</span></span>` +
    `<label class="paper-switch-field"><span>${escapeHtml(t("settings.paper"))}</span>` +
    `<select data-preview-paper aria-label="${escapeHtml(t("preview.paperAria"))}">${paperOptions}</select></label>` +
    `${
      isA4
        ? `<label class="zoom-field"><span>${escapeHtml(t("preview.zoom"))}</span>` +
          `<select data-a4-zoom><option value="fit">${escapeHtml(t("preview.zoomFit"))}</option>` +
          `<option value="actual">${escapeHtml(t("preview.zoomActual"))}</option></select></label>`
        : ""
    }` +
    `<button type="button" class="btn preview-close" data-close>${renderIcon("x", 16)}` +
    `<span>${escapeHtml(t("preview.close"))}</span><kbd>Esc</kbd></button>` +
    `</div></header>` +
    `<div class="preview-top">` +
    slider("offsetX", "preview.offsetX", isA4 ? -paper.widthMm : -30, isA4 ? paper.widthMm : 30, 0.5) +
    slider("width", "preview.width", 10, widthMax, isA4 ? 0.1 : 0.5) +
    `</div>` +
    `<div class="preview-body" role="group" aria-label="${escapeHtml(t("preview.controlsAria"))}">` +
    `<aside class="preview-side preview-side-left"><label class="vertical-slider">` +
    `<span class="vertical-label">${escapeHtml(t("preview.offsetY"))}</span>` +
    `<input data-control="offsetY" type="range" min="${isA4 ? -paper.heightMm : -30}" max="${
      isA4 ? paper.heightMm : 30
    }" step="0.5" value="${editor.offsetY}">` +
    `<output data-value="offsetY">${escapeHtml(valueText("offsetY"))}</output></label></aside>` +
    `<div class="preview-pages" data-pages tabindex="0" aria-label="${escapeHtml(t("preview.pagesAria"))}"></div>` +
    `<aside class="preview-side preview-side-right"><label class="vertical-slider">` +
    `<span class="vertical-label">${escapeHtml(t("preview.height"))}</span>` +
    `<input data-control="height" type="range" min="5" max="${heightMax}" step="${isA4 ? 0.1 : 0.5}" value="${
      editor.height
    }">` +
    `<output data-value="height">${escapeHtml(valueText("height"))}</output></label></aside>` +
    `</div>` +
    `<footer class="preview-footer">` +
    slider("fontSize", "preview.fontSize", 6, getFontSizeLimit(paper), 1, "preview-font-slider") +
    `<div class="preview-actions">` +
    `<button type="button" class="btn preview-reset" data-reset>${renderIcon("reset", 17)}<span>${escapeHtml(
      t("preview.reset"),
    )}</span></button>` +
    `<button type="button" class="btn primary preview-print" data-print>${renderIcon("printer", 19)}<span>${escapeHtml(
      t("preview.print"),
    )}</span></button>` +
    `</div></footer></div>`
  );
}

function openPreviewDialog() {
  let initial;
  try {
    initial = computeLayout(items, settings);
  } catch (error) {
    showToast(layoutErrorMessage(error), "error", 6500);
    return;
  }

  const dialog = $("#preview-dialog");
  if (dialog.open) return;
  const paper = initial.paper;
  const isA4 = paper.isA4;
  const baseline = initial.settings;
  const editor = {
    offsetX: 0,
    offsetY: 0,
    width: baseline.width,
    height: baseline.height,
    fontSize: baseline.fontSize,
  };
  dialog.classList.toggle("is-wide", isA4);
  dialog.innerHTML = previewTemplate(initial, editor);
  dialog.showModal();

  const pagesHost = $("[data-pages]", dialog);
  const summary = $("[data-summary]", dialog);
  const warning = $("[data-warning]", dialog);
  const zoomSelect = $("[data-a4-zoom]", dialog);
  const controls = $$("[data-control]", dialog);
  let built = initial;
  let observer = null;
  let closed = false;

  const updateOutputs = () => {
    for (const key of Object.keys(editor)) {
      const output = $(`[data-value="${key}"]`, dialog);
      if (!output) continue;
      output.textContent = `${formatNumber(editor[key])} ${key === "fontSize" ? "pt" : "mm"}`;
    }
  };

  const fitA4 = () => {
    if (!isA4 || !zoomSelect) return;
    const pxPerMm = 96 / 25.4;
    const styles = window.getComputedStyle(pagesHost);
    const paddingX = (parseFloat(styles.paddingLeft) || 0) + (parseFloat(styles.paddingRight) || 0);
    const paddingY = (parseFloat(styles.paddingTop) || 0) + (parseFloat(styles.paddingBottom) || 0);
    const frameWidth = paper.widthMm * pxPerMm + 30 + 0.5 * pxPerMm;
    const frameHeight = paper.heightMm * pxPerMm + 25 + 0.5 * pxPerMm;
    const availableWidth = Math.max(1, pagesHost.clientWidth - paddingX);
    const availableHeight = Math.max(1, pagesHost.clientHeight - paddingY);
    const fit = Math.max(
      0.05,
      Math.min(1, availableWidth / frameWidth, availableHeight / frameHeight),
    );
    const zoom = zoomSelect.value === "actual" ? 1 : fit;
    for (const frame of pagesHost.querySelectorAll(".barcode-paper-frame")) {
      frame.style.zoom = String(zoom);
    }
  };

  const updateOverflowWarning = () => {
    let overflow = false;
    for (const page of pagesHost.querySelectorAll(".barcode-print-page")) {
      const bounds = page.getBoundingClientRect();
      if (!bounds.width) continue;
      const marginPixels = (bounds.width / built.paperWidth) * built.settings.margin;
      for (const node of page.querySelectorAll(".barcode-label,.barcode-text>span")) {
        const rect = node.getBoundingClientRect();
        if (
          rect.left < bounds.left + marginPixels - 1 ||
          rect.top < bounds.top + marginPixels - 1 ||
          rect.right > bounds.right - marginPixels + 1 ||
          rect.bottom > bounds.bottom - marginPixels + 1
        ) {
          overflow = true;
          break;
        }
      }
      if (overflow) break;
    }
    warning.hidden = !overflow;
    return overflow;
  };

  const syncHeightRange = () => {
    if (!isA4) return;
    const heightControl = $('[data-control="height"]', dialog);
    const maximum = getHeightLimit(paper, baseline.margin, editor.fontSize, baseline.border, editor.offsetY);
    heightControl.max = String(maximum);
    if (editor.height > maximum) {
      editor.height = maximum;
      heightControl.value = String(maximum);
      settings = { ...settings, height: maximum };
      $("#settings-form").elements.height.value = formatNumber(maximum);
    }
  };

  const render = () => {
    try {
      built = computeLayout(items, settings, editor);
    } catch (error) {
      showToast(layoutErrorMessage(error), "error", 6500);
      dialog.close();
      return;
    }
    pagesHost.innerHTML = renderPreviewFrames(built);
    summary.textContent =
      `${t(`paper.${paper.id}.name`)} · ` +
      t("preview.summary", {
        labels: built.count,
        pages: built.pageCount,
        columns: built.columns,
        rows: built.rows,
      });
    updateOutputs();
    for (const control of controls) updateRangeFill(control);
    fitA4();
    updateOverflowWarning();
  };

  const onClosed = () => {
    if (closed) return;
    closed = true;
    observer?.disconnect();
    syncSettingsForm();
    updateSummary();
    saveNow();
  };
  dialog.addEventListener("close", onClosed, { once: true });

  $("[data-close]", dialog).addEventListener("click", () => dialog.close());
  $("[data-preview-paper]", dialog).addEventListener("change", (event) => {
    const nextPaper = event.target.value;
    if (!PAPER_ORDER.includes(nextPaper) || nextPaper === paper.id) return;
    selectPaper(nextPaper);
    dialog.addEventListener("close", () => openPreviewDialog(), { once: true });
    dialog.close();
  });

  for (const control of controls) {
    control.addEventListener("input", () => {
      if (control.value === "" || !control.validity.valid) return;
      const key = control.dataset.control;
      const value = Number(control.value);
      if (!Number.isFinite(value)) return;
      editor[key] = value;
      if (key === "width" || key === "height" || key === "fontSize") {
        settings = { ...settings, [key]: value };
        const formInput = $("#settings-form").elements[key];
        if (formInput) formInput.value = formatNumber(value);
      }
      syncHeightRange();
      render();
    });
  }

  $("[data-reset]", dialog).addEventListener("click", () => {
    Object.assign(editor, {
      offsetX: 0,
      offsetY: 0,
      width: baseline.width,
      height: baseline.height,
      fontSize: baseline.fontSize,
    });
    settings = {
      ...settings,
      width: baseline.width,
      height: baseline.height,
      fontSize: baseline.fontSize,
    };
    for (const control of controls) control.value = String(editor[control.dataset.control]);
    for (const key of ["width", "height", "fontSize"]) {
      $("#settings-form").elements[key].value = formatNumber(baseline[key]);
    }
    syncHeightRange();
    render();
  });

  $("[data-print]", dialog).addEventListener("click", () => {
    if (updateOverflowWarning() && !window.confirm(t("preview.overflowConfirm"))) return;
    const html = buildPrintDocument(built, {
      title: t("preview.documentTitle"),
      lang: LOCALE_HTML_LANG[getLocale()],
    });
    dialog.close();
    printHtmlDocument(html, {
      restoreFocus: false,
      onError: () => showToast(t("toast.printFailed"), "error", 6500),
    });
  });

  if (isA4) {
    zoomSelect.addEventListener("change", () => {
      fitA4();
      updateOverflowWarning();
    });
    if ("ResizeObserver" in window) {
      observer = new ResizeObserver(() => {
        fitA4();
        updateOverflowWarning();
      });
      observer.observe(pagesHost);
    }
  }

  render();
}

// ---------------------------------------------------------------------------
// Help dialog
// ---------------------------------------------------------------------------

function openHelpDialog() {
  const dialog = $("#help-dialog");
  if (dialog.open) return;
  const sections = [
    ["barcode", "help.directTitle", "help.directBody"],
    ["sheet", "help.excelTitle", "help.excelBody"],
    ["printer", "help.printTitle", "help.printBody"],
    ["lock", "help.privacyTitle", "help.privacyBody"],
    ["check", "help.encodingTitle", "help.encodingBody"],
  ];
  dialog.innerHTML =
    `<div class="help-shell">` +
    `<header class="help-header"><span class="help-header-icon">${renderIcon("help", 20)}</span>` +
    `<h2 id="help-title">${escapeHtml(t("help.title"))}</h2></header>` +
    `<div class="help-body">` +
    sections
      .map(
        ([icon, titleKey, bodyKey]) =>
          `<section class="help-item"><span class="help-item-icon">${renderIcon(icon, 19)}</span>` +
          `<div><h3>${escapeHtml(t(titleKey))}</h3><p>${escapeHtml(t(bodyKey))}</p></div></section>`,
      )
      .join("") +
    `</div>` +
    `<footer class="help-footer"><span class="help-version">${escapeHtml(
      t("help.version", { version: APP_VERSION }),
    )}</span><button type="button" class="btn primary" data-help-close>${escapeHtml(
      t("help.close"),
    )}</button></footer></div>`;
  dialog.showModal();
  $("[data-help-close]", dialog).addEventListener("click", () => dialog.close());
}

function openAboutDialog() {
  const dialog = $("#about-dialog");
  if (dialog.open) return;
  const section = (titleKey, bodyKey) =>
    `<section class="about-section"><h3>${escapeHtml(t(titleKey))}</h3><p>${escapeHtml(t(bodyKey))}</p></section>`;
  dialog.innerHTML =
    `<div class="help-shell about-shell">` +
    `<header class="help-header about-header"><span class="help-header-icon">${renderIcon("info", 20)}</span>` +
    `<div><h2 id="about-title">${escapeHtml(t("about.title"))}</h2>` +
    `<p>${escapeHtml(t("about.subtitle"))}</p></div></header>` +
    `<div class="help-body about-body">` +
    `<div class="about-brand-row"><span class="about-brand-icon">${renderIcon("barcode", 28)}</span>` +
    `<div><strong>Barcode Label Printer</strong><span>${escapeHtml(t("about.tagline"))}</span></div>` +
    `<em>v${escapeHtml(APP_VERSION)}</em></div>` +
    `<p class="about-copyright">© 2026 Liu Yonghui. ${escapeHtml(t("about.rights"))}</p>` +
    section("about.portableTitle", "about.portableBody") +
    section("about.licenseTitle", "about.licenseBody") +
    section("about.thirdPartyTitle", "about.thirdPartyBody") +
    section("about.disclaimerTitle", "about.disclaimerBody") +
    `<section class="about-section about-source"><h3>${escapeHtml(t("about.source"))}</h3>` +
    `<a href="https://github.com/liuyonghui700425/BarcodeLabelPrinter" target="_blank" rel="noopener noreferrer">` +
    `github.com/liuyonghui700425/BarcodeLabelPrinter</a></section>` +
    `</div>` +
    `<footer class="help-footer about-footer"><span class="help-version">${escapeHtml(
      t("help.version", { version: APP_VERSION }),
    )}</span><button type="button" class="btn primary" data-about-close>${escapeHtml(
      t("help.close"),
    )}</button></footer></div>`;
  dialog.showModal();
  $("[data-about-close]", dialog).addEventListener("click", () => dialog.close());
}

// ---------------------------------------------------------------------------
// Language
// ---------------------------------------------------------------------------

function updateLanguageButtons() {
  for (const button of $$(".language-button")) {
    const active = button.dataset.locale === getLocale();
    button.classList.toggle("is-active", active);
    button.setAttribute("aria-pressed", active ? "true" : "false");
  }
}

function changeLanguage(locale) {
  if (!["zh", "en", "de"].includes(locale) || locale === getLocale()) return;
  setLocale(locale);
  writeStoredLanguage(storage, locale);
  document.documentElement.lang = LOCALE_HTML_LANG[locale];
  document.title = t("app.title");
  applyTranslations(document);
  updateLanguageButtons();
  renderPaperOptions();
  renderList();
  if (excelWorkbook) updateExcelPreview();
}

// ---------------------------------------------------------------------------
// Event wiring and start-up
// ---------------------------------------------------------------------------

function bindEvents() {
  updateLanguageButtons();
  const languageButtons = $$(".language-button");
  for (const button of languageButtons) {
    button.addEventListener("click", () => changeLanguage(button.dataset.locale));
  }
  $("#language-switch").addEventListener("keydown", (event) => {
    if (!event.target.closest(".language-button")) return;
    if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
    event.preventDefault();
    const locales = languageButtons.map((button) => button.dataset.locale);
    let index = locales.indexOf(getLocale());
    if (event.key === "ArrowLeft") index = (index - 1 + locales.length) % locales.length;
    if (event.key === "ArrowRight") index = (index + 1) % locales.length;
    if (event.key === "Home") index = 0;
    if (event.key === "End") index = locales.length - 1;
    changeLanguage(locales[index]);
    languageButtons[index].focus();
  });
  $("#help-button").addEventListener("click", openHelpDialog);
  $("#open-about").addEventListener("click", openAboutDialog);

  for (const tab of $$(".tab")) {
    tab.addEventListener("click", () => activateTab(tab.dataset.tab));
  }
  $(".tabs").addEventListener("keydown", (event) => {
    if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
    const tabs = $$(".tab");
    const current = tabs.findIndex((tab) => tab.dataset.tab === $(".tab.is-active")?.dataset.tab);
    let next = current;
    if (event.key === "ArrowRight") next = (current + 1) % tabs.length;
    if (event.key === "ArrowLeft") next = (current - 1 + tabs.length) % tabs.length;
    if (event.key === "Home") next = 0;
    if (event.key === "End") next = tabs.length - 1;
    event.preventDefault();
    activateTab(tabs[next].dataset.tab);
    tabs[next].focus();
  });

  $("#add-direct").addEventListener("click", addDirect);
  $("#direct-values").addEventListener("keydown", (event) => {
    if (event.key === "Enter" && !event.shiftKey && !event.isComposing) {
      event.preventDefault();
      addDirect();
    }
  });
  $("#direct-qty-minus").addEventListener("click", () => {
    setDirectQuantity(normalizeQuantity($("#direct-quantity").value, 1) - 1);
  });
  $("#direct-qty-plus").addEventListener("click", () => {
    setDirectQuantity(normalizeQuantity($("#direct-quantity").value, 1) + 1);
  });
  $("#direct-quantity").addEventListener("change", () => {
    setDirectQuantity($("#direct-quantity").value);
  });

  $("#paper-options").addEventListener("click", (event) => {
    const option = event.target.closest(".paper-option");
    if (option) selectPaper(option.dataset.paper);
  });
  $("#paper-options").addEventListener("keydown", (event) => {
    const option = event.target.closest(".paper-option");
    if (!option || !["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Home", "End"].includes(event.key)) {
      return;
    }
    event.preventDefault();
    const current = PAPER_ORDER.indexOf(settings.paper);
    let next = current;
    if (event.key === "ArrowLeft" || event.key === "ArrowUp") next = (current - 1 + PAPER_ORDER.length) % PAPER_ORDER.length;
    if (event.key === "ArrowRight" || event.key === "ArrowDown") next = (current + 1) % PAPER_ORDER.length;
    if (event.key === "Home") next = 0;
    if (event.key === "End") next = PAPER_ORDER.length - 1;
    selectPaper(PAPER_ORDER[next]);
    $(`.paper-option[data-paper="${PAPER_ORDER[next]}"]`, $("#paper-options")).focus();
  });
  const settingsForm = $("#settings-form");
  settingsForm.addEventListener("submit", (event) => event.preventDefault());
  settingsForm.addEventListener("input", () => applySettingsFromForm(false));
  settingsForm.addEventListener("change", () => applySettingsFromForm(true));
  $("#reset-settings").addEventListener("click", resetSettings);

  $("#excel-drop").addEventListener("click", () => $("#excel-file").click());
  $("#excel-file").addEventListener("change", (event) => {
    const file = event.target.files?.[0];
    if (file) handleExcelFile(file);
  });
  $("#excel-file-remove").addEventListener("click", () => {
    clearExcel();
    $("#excel-drop").focus();
  });
  $("#excel-sheet").addEventListener("change", updateExcelColumns);
  $("#excel-column").addEventListener("change", updateExcelPreview);
  $("#excel-import").addEventListener("click", importExcelColumn);
  const dropzone = $("#excel-drop");
  for (const type of ["dragenter", "dragover"]) {
    dropzone.addEventListener(type, (event) => {
      event.preventDefault();
      if (!excelBusy) dropzone.classList.add("is-dragging");
    });
  }
  for (const type of ["dragleave", "dragend", "drop"]) {
    dropzone.addEventListener(type, (event) => {
      event.preventDefault();
      dropzone.classList.remove("is-dragging");
    });
  }
  dropzone.addEventListener("drop", (event) => {
    const file = event.dataTransfer?.files?.[0];
    if (file) handleExcelFile(file);
  });
  window.addEventListener("dragover", (event) => {
    if (event.dataTransfer?.types?.includes("Files")) event.preventDefault();
  });
  window.addEventListener("drop", (event) => {
    if (event.dataTransfer?.types?.includes("Files")) event.preventDefault();
  });

  const listBody = $("#list-body");
  listBody.addEventListener("input", handleListInput);
  listBody.addEventListener("change", handleListChange);
  listBody.addEventListener("click", (event) => {
    const button = event.target.closest(".row-delete");
    if (!button) return;
    const row = button.closest("tr[data-id]");
    const id = Number(row?.dataset.id);
    items = items.filter((item) => item.id !== id);
    renderList();
    scheduleSave();
  });
  $("#clear-list").addEventListener("click", () => {
    if (!items.length) return;
    if (!window.confirm(t("confirm.clear"))) return;
    items = [];
    renderList();
    scheduleSave();
    showToast(t("toast.clearDone"), "info", 3000);
  });
  $("#open-preview").addEventListener("click", openPreviewDialog);

  window.addEventListener("beforeunload", saveNow);
  window.addEventListener("pagehide", saveNow);
}

function init() {
  installStaticIcons();
  for (const element of $$("[data-version]")) element.textContent = APP_VERSION;
  document.documentElement.lang = LOCALE_HTML_LANG[getLocale()];
  document.title = t("app.title");
  applyTranslations(document);
  bindEvents();
  renderPaperOptions();
  syncSettingsForm();
  renderList();
  if (restoredDraft?.items.length) {
    window.setTimeout(() => showToast(t("toast.draftRestored"), "info", 3400), 320);
  }
  if (!storageOk) {
    window.setTimeout(() => showToast(t("toast.storageUnavailable"), "info", 6500), 650);
  }
}

/**
 * The Windows launcher injects window.__BLP_DESKTOP__ and uses these tiny
 * presence pings to stop its local server when the last app window closes.
 * Static hosting (GitHub Pages) never executes this branch.
 */
function startDesktopPresence() {
  if (window.__BLP_DESKTOP__ !== true) return;
  let clientId = "";
  try {
    clientId = sessionStorage.getItem("blp.desktop.client") || "";
    if (!clientId) {
      clientId =
        typeof crypto.randomUUID === "function"
          ? crypto.randomUUID()
          : `client-${Date.now()}-${Math.random().toString(36).slice(2)}`;
      sessionStorage.setItem("blp.desktop.client", clientId);
    }
  } catch {
    clientId = `client-${Date.now()}-${Math.random().toString(36).slice(2)}`;
  }
  const report = (leaving) => {
    const body = JSON.stringify({ id: clientId, leaving });
    try {
      if (leaving && navigator.sendBeacon) {
        navigator.sendBeacon("/__presence", new Blob([body], { type: "application/json" }));
      } else {
        fetch("/__presence", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body,
          keepalive: true,
        }).catch(() => {});
      }
    } catch {
      // Presence is only a lifecycle hint for the desktop launcher.
    }
  };
  report(false);
  window.setInterval(() => report(false), 4000);
  window.addEventListener("pagehide", () => report(true));
  window.addEventListener("pageshow", (event) => {
    if (event.persisted) report(false);
  });
}

init();
startDesktopPresence();
