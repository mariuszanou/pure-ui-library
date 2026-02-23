import Accordion from "../../src/components/accordion/Accordion.js";

/* ── §1 — modes ──────────────────────────────────────────── */
const accMulti = new Accordion(document.getElementById("accMulti"), {
  multiple: true,
});
const accSingle = new Accordion(document.getElementById("accSingle"), {
  multiple: false,
  allowCollapseAll: true,
});

/* ── §2 — collapse all ───────────────────────────────────── */
const accNoCollapse = new Accordion(document.getElementById("accNoCollapse"), {
  multiple: false,
  allowCollapseAll: false,
});
const accYesCollapse = new Accordion(
  document.getElementById("accYesCollapse"),
  { multiple: false, allowCollapseAll: true },
);

/* ── §3 — programmatic control ───────────────────────────── */
let accPg = new Accordion(document.getElementById("accPg"), {
  multiple: true,
});

function updatePgState() {
  if (!accPg || !accPg.headers) {
    document.getElementById("pgOpenState").textContent = "destroyed";
    return;
  }
  const openIndices = accPg.headers
    .map((h, i) => (h.getAttribute("aria-expanded") === "true" ? i : -1))
    .filter((i) => i !== -1);
  document.getElementById("pgOpenState").textContent = openIndices.length
    ? JSON.stringify(openIndices)
    : "none";
}

// Patch methods to keep state bar in sync
["open", "close", "toggle"].forEach((method) => {
  const orig = accPg[method].bind(accPg);
  accPg[method] = function (...args) {
    orig(...args);
    updatePgState();
  };
});

window.pgOpen = (i) => {
  if (accPg) accPg.open(i);
  updatePgState();
};
window.pgClose = (i) => {
  if (accPg) accPg.close(i);
  updatePgState();
};
window.pgToggle = (i) => {
  if (accPg) accPg.toggle(i);
  updatePgState();
};
window.pgDestroy = () => {
  if (accPg) accPg.destroy();
  accPg = null;
  updatePgState();
};

updatePgState();
