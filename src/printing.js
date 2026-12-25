/**
 * Send a self-contained HTML document to the browser's print dialog through a hidden
 * same-origin iframe. This keeps the application UI out of the printed pages.
 */
export function printHtmlDocument(html, { onError = () => {}, restoreFocus = true } = {}) {
  const previousFocus = document.activeElement;
  const frame = document.createElement("iframe");
  frame.setAttribute("aria-hidden", "true");
  frame.tabIndex = -1;
  frame.style.cssText =
    "position:fixed;right:0;bottom:0;width:1px;height:1px;border:0;opacity:0;pointer-events:none";
  document.body.appendChild(frame);

  const printWindow = frame.contentWindow;
  const doc = frame.contentDocument;
  let cleaned = false;
  let fallbackTimer = 0;

  const cleanup = () => {
    if (cleaned) return;
    cleaned = true;
    window.clearTimeout(fallbackTimer);
    window.setTimeout(() => {
      frame.remove();
      if (
        restoreFocus &&
        previousFocus?.isConnected &&
        typeof previousFocus.focus === "function"
      ) {
        previousFocus.focus({ preventScroll: true });
      }
    }, 0);
  };

  printWindow.addEventListener("afterprint", cleanup, { once: true });
  doc.open();
  doc.write(html);
  doc.close();
  // Safety net for browsers that never dispatch afterprint after a cancelled dialog.
  fallbackTimer = window.setTimeout(cleanup, 5 * 60 * 1000);

  const fontsReady = doc.fonts?.ready ?? Promise.resolve();
  Promise.resolve(fontsReady)
    .then(() => {
      window.setTimeout(() => {
        if (cleaned) return;
        try {
          printWindow.focus();
          printWindow.print();
        } catch (error) {
          cleanup();
          onError(error);
        }
      }, 80);
    })
    .catch((error) => {
      cleanup();
      onError(error);
    });

  return { cleanup };
}
