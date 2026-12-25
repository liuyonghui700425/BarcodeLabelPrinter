import fs from "node:fs";
import vm from "node:vm";

/**
 * The browser loads SheetJS as a classic UMD script. Loading the same vendored
 * file in a VM gives the Node tests a faithful global-style build without
 * needing a bundler or network access.
 */
export function loadSheetJs() {
  const code = fs.readFileSync(
    new URL("../src/vendor/xlsx.full.min.js", import.meta.url),
    "utf8",
  );
  const context = { module: { exports: {} }, exports: {}, console };
  context.module.exports = context.exports;
  context.globalThis = context;
  vm.createContext(context);
  vm.runInContext(code, context, { filename: "xlsx.full.min.js" });
  return context.exports;
}
