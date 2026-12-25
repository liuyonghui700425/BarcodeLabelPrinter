const PATHS = {
  barcode:
    '<path d="M3.5 5v14"/><path d="M7 5v14" stroke-width="2.6"/><path d="M10.5 5v14"/><path d="M14 5v14" stroke-width="2.6"/><path d="M17.5 5v14"/><path d="M20.5 5v14" stroke-width="1.1"/>',
  lock:
    '<rect x="5" y="10" width="14" height="10" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/><path d="M12 14v2"/>',
  help:
    '<circle cx="12" cy="12" r="9"/><path d="M9.8 9a2.3 2.3 0 1 1 3.5 2c-.8.5-1.3 1-1.3 2"/><path d="M12 16.8h.01" stroke-width="2.6"/>',
  globe:
    '<circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><path d="M12 3a14 14 0 0 1 0 18a14 14 0 0 1 0-18"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  minus: '<path d="M5 12h14"/>',
  upload:
    '<path d="M12 15V4m0 0L7.5 8.5M12 4l4.5 4.5"/><path d="M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3"/>',
  file:
    '<path d="M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8z"/><path d="M14 3v5h5"/><path d="M8.5 13h7M8.5 17h5"/>',
  sheet:
    '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M3 14h18M9 4v16M15 4v16"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>',
  trash:
    '<path d="M4 7h16M9 7V4h6v3M6.5 7l.8 13h9.4l.8-13"/><path d="M10 11v5.5M14 11v5.5"/>',
  printer:
    '<path d="M7 8V3h10v5"/><rect x="3" y="8" width="18" height="9" rx="2"/><path d="M7 14h10v7H7z"/><path d="M17 11h.01" stroke-width="2.5"/>',
  arrowRight: '<path d="M4 12h16M14 6l6 6-6 6"/>',
  check: '<path d="M5 12.5l4.3 4.3L19 6.8"/>',
  warning:
    '<path d="M12 3.5L2.8 19a1 1 0 0 0 .9 1.5h16.6a1 1 0 0 0 .9-1.5z"/><path d="M12 9v5"/><path d="M12 17h.01" stroke-width="2.6"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5"/><path d="M12 7.8h.01" stroke-width="2.6"/>',
  reset:
    '<path d="M4 4v6h6"/><path d="M4.6 15a8 8 0 1 0 .5-7.4L4 10"/>',
  drag:
    '<path d="M12 3v18M3 12h18"/><path d="M9.5 5.5L12 3l2.5 2.5M9.5 18.5L12 21l2.5-2.5M5.5 9.5L3 12l2.5 2.5M18.5 9.5L21 12l-2.5 2.5"/>',
  spark:
    '<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"/><path d="M19 16v4M17 18h4"/>',
};

/** Small inline icon set (stroke icons, 24x24 viewBox, currentColor). */
export function renderIcon(name, size = 18) {
  const path = PATHS[name] || "";
  return (
    `<svg class="icon icon-${name}" width="${Number(size)}" height="${Number(size)}" viewBox="0 0 24 24" ` +
    `fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" ` +
    `stroke-linejoin="round" aria-hidden="true" focusable="false">${path}</svg>`
  );
}

export function installStaticIcons(root = document) {
  for (const slot of root.querySelectorAll("[data-icon]")) {
    slot.innerHTML = renderIcon(slot.dataset.icon, Number(slot.dataset.iconSize) || 18);
  }
}
