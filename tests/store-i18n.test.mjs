import assert from "node:assert/strict";
import test from "node:test";

import {
  LOCALE_LABELS,
  SUPPORTED_LOCALES,
  applyTranslations,
  getLocale,
  messageKeys,
  rawMessage,
  resolveLocale,
  setLocale,
  t,
  translate,
} from "../src/i18n.js";
import { DEFAULT_SETTINGS, normalizeSettings } from "../src/layout.js";
import {
  DRAFT_KEY,
  DRAFT_VERSION,
  LANGUAGE_KEY,
  readDraft,
  readStoredLanguage,
  writeDraft,
  writeStoredLanguage,
} from "../src/store.js";

class MemoryStorage {
  constructor(initial = {}) {
    this.map = new Map(Object.entries(initial));
  }
  getItem(key) {
    return this.map.has(key) ? this.map.get(key) : null;
  }
  setItem(key, value) {
    this.map.set(key, String(value));
  }
  removeItem(key) {
    this.map.delete(key);
  }
}

test("all three locales expose the same non-empty keys and placeholders", () => {
  assert.deepEqual([...SUPPORTED_LOCALES], ["zh", "en", "de"]);
  assert.deepEqual(Object.keys(LOCALE_LABELS), [...SUPPORTED_LOCALES]);
  const baseline = messageKeys("zh").sort();
  assert.ok(baseline.length > 100);
  for (const locale of SUPPORTED_LOCALES) {
    assert.deepEqual(messageKeys(locale).sort(), baseline, locale);
    for (const key of baseline) {
      const message = rawMessage(locale, key);
      assert.equal(typeof message, "string", `${locale}:${key}`);
      assert.ok(message.trim().length > 0, `${locale}:${key} should not be empty`);
      const placeholders = (item) =>
        [...String(item).matchAll(/\{(\w+)\}/g)].map((match) => match[1]).sort().join(",");
      assert.equal(placeholders(message), placeholders(rawMessage("zh", key)), `${locale}:${key}`);
    }
  }
});

test("translation interpolates values and falls back without throwing", () => {
  assert.equal(
    translate("en", "toast.added", { count: 2, quantity: 3, labels: 6 }),
    "Added 2 value(s) × 3 — 6 label(s)",
  );
  assert.match(translate("zh", "error.TOO_MANY_LABELS", { count: 7, max: 5 }), /7.*5/);
  assert.equal(translate("en", "missing.key"), "missing.key");
  assert.equal(translate("xx", "app.title"), rawMessage("en", "app.title"));
  assert.equal(translate("en", "excel.sample"), "e.g. {samples}");
  setLocale("zh");
  assert.equal(getLocale(), "zh");
  assert.equal(t("input.add"), "添加到列表");
  setLocale("de");
  assert.equal(t("input.add"), "Zur Liste hinzufügen");
  setLocale("bogus");
  assert.equal(getLocale(), "en");
});

test("browser language resolution prefers a supported stored value", () => {
  assert.equal(resolveLocale("zh", ["de-DE", "en-US"]), "zh");
  assert.equal(resolveLocale("", ["de-DE", "en-US"]), "de");
  assert.equal(resolveLocale(null, ["zh-CN", "en-US"]), "zh");
  assert.equal(resolveLocale(null, ["fr-FR", "en-GB"]), "en");
  assert.equal(resolveLocale(null, ["fr-FR"]), "en");
  assert.equal(resolveLocale("bad", "zh-TW"), "zh");
  assert.equal(resolveLocale("bad", undefined), "en");
});

test("applyTranslations updates text, placeholders, titles and aria labels", () => {
  setLocale("en");
  const attributes = new Map();
  const element = (dataset = {}) => ({
    dataset,
    textContent: "",
    setAttribute(name, value) {
      attributes.set(`${name}`, value);
    },
  });
  const text = element({ i18n: "app.title" });
  const placeholder = element({ i18nPlaceholder: "input.placeholder" });
  const title = element({ i18nTitle: "header.localOnlyTitle" });
  const aria = element({ i18nAriaLabel: "header.language" });
  const fakeRoot = {
    querySelectorAll(selector) {
      return {
        "[data-i18n]": [text],
        "[data-i18n-placeholder]": [placeholder],
        "[data-i18n-title]": [title],
        "[data-i18n-aria-label]": [aria],
      }[selector] || [];
    },
  };
  applyTranslations(fakeRoot);
  assert.equal(text.textContent, "Barcode Label Printer");
  assert.equal(attributes.get("placeholder"), rawMessage("en", "input.placeholder"));
  assert.equal(attributes.get("title"), rawMessage("en", "header.localOnlyTitle"));
  assert.equal(attributes.get("aria-label"), rawMessage("en", "header.language"));
  setLocale("en");
});

test("a draft round-trips items and normalised settings", () => {
  const storage = new MemoryStorage();
  assert.equal(readDraft(storage), null);
  assert.equal(writeDraft(storage, {
    items: [
      { id: 1, value: "HW-001", quantity: 3 },
      { id: 2, value: "中文", quantity: 999 },
    ],
    settings: { ...DEFAULT_SETTINGS, paper: "a4", width: 500, fontSize: 200 },
  }), true);
  const stored = JSON.parse(storage.getItem(DRAFT_KEY));
  assert.equal(stored.version, DRAFT_VERSION);
  assert.deepEqual(stored.items, [
    { value: "HW-001", quantity: 3 },
    { value: "中文", quantity: 999 },
  ]);
  assert.equal(stored.settings.width, 197);
  assert.equal(stored.settings.fontSize, 120);
  const draft = readDraft(storage);
  assert.deepEqual(draft.items, [
    { value: "HW-001", quantity: 3 },
    { value: "中文", quantity: 999 },
  ]);
  assert.deepEqual(draft.settings, normalizeSettings({ ...DEFAULT_SETTINGS, paper: "a4", width: 500, fontSize: 200 }));
  assert.deepEqual(Object.keys(draft.items[0]).sort(), ["quantity", "value"]);
});

test("draft reading is defensive about corrupt, old and invalid data", () => {
  const storage = new MemoryStorage();
  storage.setItem(DRAFT_KEY, "{broken");
  assert.equal(readDraft(storage), null);
  storage.setItem(DRAFT_KEY, JSON.stringify({ version: 99, items: [] }));
  assert.equal(readDraft(storage), null);
  storage.setItem(DRAFT_KEY, JSON.stringify({ version: 1, settings: { paper: "a4" } }));
  assert.equal(readDraft(storage), null);
  storage.setItem(DRAFT_KEY, JSON.stringify({
    version: 1,
    items: [null, "junk", { value: "A", quantity: 0 }, { value: 7, quantity: "5000" }],
    settings: { ...DEFAULT_SETTINGS, paper: "4x8" },
  }));
  const draft = readDraft(storage);
  assert.deepEqual(draft.items, [
    { value: "A", quantity: 1 },
    { value: "7", quantity: 999 },
  ]);
  assert.equal(draft.settings.paper, "4x8");
  assert.equal(readDraft(null), null);
  assert.equal(readDraft({}), null);
  assert.equal(readStoredLanguage(null), "");
});

test("writeDraft fails softly when storage throws and language persists", () => {
  const broken = {
    getItem() {
      throw new Error("denied");
    },
    setItem() {
      throw new Error("quota");
    },
  };
  assert.equal(writeDraft(broken, { items: [], settings: DEFAULT_SETTINGS }), false);
  assert.equal(writeDraft(null, { items: [], settings: DEFAULT_SETTINGS }), false);
  assert.equal(readDraft(broken), null);
  assert.equal(readStoredLanguage(broken), "");
  assert.equal(writeStoredLanguage(broken, "de"), false);

  const storage = new MemoryStorage();
  assert.equal(writeStoredLanguage(storage, "de"), true);
  assert.equal(storage.getItem(LANGUAGE_KEY), "de");
  assert.equal(readStoredLanguage(storage), "de");
});
