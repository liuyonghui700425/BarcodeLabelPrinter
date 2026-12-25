import { normalizeSettings } from "./layout.js";
import { clamp, parseIntInRange } from "./util.js";

export const DRAFT_KEY = "blp.draft.v1";
export const LANGUAGE_KEY = "blp.lang";
export const DRAFT_VERSION = 1;

function safeStorage(storage) {
  return storage && typeof storage.getItem === "function" ? storage : null;
}

/** Read an autosaved draft. Unknown versions or corrupt JSON are ignored safely. */
export function readDraft(storage) {
  const target = safeStorage(storage);
  if (!target) return null;
  try {
    const raw = target.getItem(DRAFT_KEY);
    if (!raw) return null;
    const data = JSON.parse(raw);
    if (!data || data.version !== DRAFT_VERSION || !Array.isArray(data.items)) return null;
    const items = data.items
      .filter((item) => item && typeof item === "object")
      .slice(0, 50000)
      .map((item) => ({
        value: String(item.value ?? ""),
        quantity: parseIntInRange(item.quantity, 1, 999, 1),
      }));
    return { items, settings: normalizeSettings(data.settings) };
  } catch {
    return null;
  }
}

/** Persist only draft data; no network requests are made. */
export function writeDraft(storage, { items, settings }) {
  const target = safeStorage(storage);
  if (!target) return false;
  try {
    const payload = {
      version: DRAFT_VERSION,
      savedAt: new Date().toISOString(),
      items: items
        .slice(0, 50000)
        .map(({ value, quantity }) => ({ value: String(value ?? ""), quantity: clamp(quantity, 1, 999, 1) })),
      settings: normalizeSettings(settings),
    };
    target.setItem(DRAFT_KEY, JSON.stringify(payload));
    return true;
  } catch {
    return false;
  }
}

export function readStoredLanguage(storage) {
  const target = safeStorage(storage);
  if (!target) return "";
  try {
    return target.getItem(LANGUAGE_KEY) || "";
  } catch {
    return "";
  }
}

export function writeStoredLanguage(storage, locale) {
  const target = safeStorage(storage);
  if (!target) return false;
  try {
    target.setItem(LANGUAGE_KEY, locale);
    return true;
  } catch {
    return false;
  }
}
