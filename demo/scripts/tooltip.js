import Tooltip from "../../src/components/tooltip/Tooltip.js";

/* ── Helper: create a Tooltip instance and keep the tooltip
         element's data-placement in sync with the actual rendered
         placement so CSS arrows always point the right direction.

         Tooltip.js uses position:absolute + window.scrollX/Y offsets,
         so tooltip elements must be direct children of <body> with no
         positioned ancestor — which they are in this demo.           */
function makeTooltip(triggerSel, tooltipId, opts = {}) {
  const trigger =
    typeof triggerSel === "string"
      ? document.querySelector(triggerSel)
      : triggerSel;
  if (!trigger) return null;

  // Stamp the preferred placement on the element up-front so the
  // CSS arrow is correct before the first show, and update it
  // after each show in case the flip logic chose a different side.
  const ttEl = document.getElementById(tooltipId);
  if (ttEl) ttEl.setAttribute("data-placement", opts.placement || "top");

  const instance = new Tooltip(trigger, opts);

  // After _doShow runs and position() has placed the tooltip,
  // resolve which placement was actually used and update the arrow.
  const origDoShow = instance._doShow.bind(instance);
  instance._doShow = function () {
    origDoShow();
    // position() is called inside a rAF in _doShow; we need a
    // second rAF to read back the final coordinates.
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        if (!instance.tooltip) return;
        const actual = resolveActualPlacement(instance);
        instance.tooltip.setAttribute("data-placement", actual);
      }),
    );
  };

  return instance;
}

/* Re-runs the same candidate logic as Tooltip.js to determine
         which placement was actually rendered.                       */
function resolveActualPlacement(instance) {
  const tt = instance.tooltip;
  const trigger = instance.trigger;
  if (!tt || !trigger) return instance.options.placement || "top";

  const offset = Number(instance.options.offset) || 8;
  const triggerRect = trigger.getBoundingClientRect();
  const ttRect = tt.getBoundingClientRect();
  const vw = document.documentElement.clientWidth;
  const vh = document.documentElement.clientHeight;

  const cx = triggerRect.left + triggerRect.width / 2;
  const cy = triggerRect.top + triggerRect.height / 2;

  const candidates = [
    {
      p: "top",
      left: cx - ttRect.width / 2,
      top: triggerRect.top - ttRect.height - offset,
    },
    {
      p: "bottom",
      left: cx - ttRect.width / 2,
      top: triggerRect.bottom + offset,
    },
    {
      p: "left",
      left: triggerRect.left - ttRect.width - offset,
      top: cy - ttRect.height / 2,
    },
    {
      p: "right",
      left: triggerRect.right + offset,
      top: cy - ttRect.height / 2,
    },
  ];

  const preferred = instance.options.placement || "top";
  candidates.sort((a, b) =>
    a.p === preferred ? -1 : b.p === preferred ? 1 : 0,
  );

  for (const c of candidates) {
    if (
      c.left >= 0 &&
      c.left + ttRect.width <= vw &&
      c.top >= 0 &&
      c.top + ttRect.height <= vh
    ) {
      return c.p;
    }
  }
  return preferred;
}

/* ── §1 — placements ────────────────────────────────────── */
makeTooltip('[data-tooltip="tt-top"]', "tt-top", {
  placement: "top",
  showDelay: 0,
});
makeTooltip('[data-tooltip="tt-bottom"]', "tt-bottom", {
  placement: "bottom",
  showDelay: 0,
});
makeTooltip('[data-tooltip="tt-left"]', "tt-left", {
  placement: "left",
  showDelay: 0,
});
makeTooltip('[data-tooltip="tt-right"]', "tt-right", {
  placement: "right",
  showDelay: 0,
});

/* ── §2 — delays ────────────────────────────────────────── */
makeTooltip('[data-tooltip="tt-nodelay"]', "tt-nodelay", {
  placement: "top",
  showDelay: 0,
  hideDelay: 0,
});
makeTooltip('[data-tooltip="tt-showdelay"]', "tt-showdelay", {
  placement: "top",
  showDelay: 150,
  hideDelay: 0,
});
makeTooltip('[data-tooltip="tt-longdelay"]', "tt-longdelay", {
  placement: "top",
  showDelay: 500,
  hideDelay: 0,
});
makeTooltip('[data-tooltip="tt-hidedelay"]', "tt-hidedelay", {
  placement: "bottom",
  showDelay: 0,
  hideDelay: 300,
});

/* ── §3 — trigger types ─────────────────────────────────── */
makeTooltip('[data-tooltip="tt-btn"]', "tt-btn", {
  placement: "top",
  showDelay: 0,
});
makeTooltip('[data-tooltip="tt-icon"]', "tt-icon", {
  placement: "top",
  showDelay: 0,
});
makeTooltip('[data-tooltip="tt-link"]', "tt-link", {
  placement: "bottom",
  showDelay: 0,
});
makeTooltip('[data-tooltip="tt-input"]', "tt-input", {
  placement: "right",
  showDelay: 0,
});
makeTooltip('[data-tooltip="tt-long"]', "tt-long", {
  placement: "top",
  showDelay: 0,
});

/* ── §4 — toolbar ───────────────────────────────────────── */
[
  ["tt-bold", "top"],
  ["tt-italic", "top"],
  ["tt-underline", "top"],
  ["tt-link2", "top"],
  ["tt-image", "top"],
  ["tt-undo", "top"],
  ["tt-redo", "top"],
].forEach(([id, placement]) => {
  makeTooltip(`[data-tooltip="${id}"]`, id, {
    placement,
    showDelay: 100,
  });
});

/* ── §5 — programmatic control ──────────────────────────── */
const pgTrigger = document.getElementById("pgTrigger");
const pgInstance = makeTooltip(pgTrigger, "tt-pg", {
  placement: "top",
  showDelay: 0,
});

const pgStateEl = document.getElementById("pgStateIndicator");
const pgStateVal = document.getElementById("pgStateVal");

function updatePgState() {
  if (!pgInstance) return;
  pgStateVal.textContent = pgInstance.isOpen ? "true" : "false";
  pgStateEl.classList.toggle("is-open", pgInstance.isOpen);
}

// Patch show/hide/toggle to keep state bar in sync
if (pgInstance) {
  ["show", "hide", "toggle"].forEach((method) => {
    const orig = pgInstance[method].bind(pgInstance);
    pgInstance[method] = function (...args) {
      orig(...args);
      // State updates after the delay timers fire, so poll briefly
      setTimeout(updatePgState, 0);
      setTimeout(updatePgState, 200);
    };
  });
}

document.getElementById("pgShow").addEventListener("click", () => {
  pgInstance?.show();
  setTimeout(updatePgState, 200);
});
document.getElementById("pgHide").addEventListener("click", () => {
  pgInstance?.hide();
  setTimeout(updatePgState, 50);
});
document.getElementById("pgToggle").addEventListener("click", () => {
  pgInstance?.toggle();
  setTimeout(updatePgState, 200);
});
document.getElementById("pgDestroy").addEventListener("click", () => {
  pgInstance?.destroy();
  pgStateVal.textContent = "destroyed";
  pgStateEl.classList.remove("is-open");
});

/* ── §6 — flip demos ────────────────────────────────────── */
makeTooltip('[data-tooltip="tt-flip-top"]', "tt-flip-top", {
  placement: "top",
  showDelay: 0,
});
makeTooltip('[data-tooltip="tt-flip-bottom"]', "tt-flip-bottom", {
  placement: "bottom",
  showDelay: 0,
});
