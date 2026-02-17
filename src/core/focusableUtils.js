// src/core/focusableUtils.js

// A conservative, widely-used focusable selector set.
// Note: visibility checks are handled by isFocusable().
export const FOCUSABLE_SELECTORS = [
  "a[href]",
  "area[href]",
  "button:not([disabled])",
  'input:not([disabled]):not([type="hidden"])',
  "select:not([disabled])",
  "textarea:not([disabled])",
  "iframe",
  "object",
  "embed",
  '[contenteditable="true"]',
  '[tabindex]:not([tabindex="-1"])',
].join(",");

export function isHidden(element) {
  if (!element) return true;

  if (element.hasAttribute("hidden")) return true;
  if (element.getAttribute("aria-hidden") === "true") return true;
  if (!element.isConnected) return true;

  const style = window.getComputedStyle(element);

  // Keep display:none as a hard hidden signal
  if (style.display === "none") return true;

  // IMPORTANT: Do NOT treat visibility:hidden or 0 rects as "unfocusable"
  // because modals often animate with visibility/opacity transitions.
  return false;
}

export function isFocusable(element) {
  if (!element) return false;
  if (isHidden(element)) return false;

  // Disabled form controls shouldn't be focusable
  if (element.matches("button, input, select, textarea") && element.disabled) {
    return false;
  }

  // aria-disabled is a common pattern; treat as non-focusable by default
  if (element.getAttribute("aria-disabled") === "true") return false;

  return element.matches(FOCUSABLE_SELECTORS);
}

export function getFocusableElements(container) {
  if (!container) return [];

  const nodes = Array.from(container.querySelectorAll(FOCUSABLE_SELECTORS));
  return nodes.filter(isFocusable);
}

export function getFirstFocusable(container) {
  const focusables = getFocusableElements(container);
  return focusables[0] || null;
}

export function getLastFocusable(container) {
  const focusables = getFocusableElements(container);
  return focusables[focusables.length - 1] || null;
}
