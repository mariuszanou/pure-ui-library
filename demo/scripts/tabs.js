import Tabs from "../../src/components/tabs/Tabs.js";

/* ── §1 — activation mode demos ─────────────────────────── */
new Tabs(document.getElementById("tabsManual"), { activation: "manual" });
new Tabs(document.getElementById("tabsAuto"), { activation: "auto" });

/* ── §2 — disabled tabs demos ───────────────────────────── */
new Tabs(document.getElementById("tabsDisabled1"));
new Tabs(document.getElementById("tabsDisabled2"));

/* ── §3 — visual variants ───────────────────────────────── */
new Tabs(document.getElementById("tabsUnderline"));
new Tabs(document.getElementById("tabsPills"));
new Tabs(document.getElementById("tabsBoxed"));

/* ── §4 — rich content ──────────────────────────────────── */
new Tabs(document.getElementById("tabsRich"));

/* ── §5 — programmatic control ──────────────────────────── */
const pgTabs = new Tabs(document.getElementById("tabsPg"));

const pgActiveIdxEl = document.getElementById("pgActiveIdx");
const pgActiveIdxVal = document.getElementById("pgActiveIdxVal");

function updatePgState() {
  pgActiveIdxVal.textContent = String(pgTabs.activeIndex);
  pgActiveIdxEl.classList.toggle("is-active", pgTabs.activeIndex >= 0);
}

// Patch activate to keep state bar in sync
const origActivate = pgTabs.activate.bind(pgTabs);
pgTabs.activate = function (index, opts) {
  origActivate(index, opts);
  updatePgState();
};

document
  .getElementById("pgActivate0")
  .addEventListener("click", () => pgTabs.activate(0));
document
  .getElementById("pgActivate1")
  .addEventListener("click", () => pgTabs.activate(1));
document
  .getElementById("pgActivate2")
  .addEventListener("click", () => pgTabs.activate(2));
document
  .getElementById("pgActivateNoFocus")
  .addEventListener("click", () => pgTabs.activate(1, { focus: false }));
document.getElementById("pgDestroy").addEventListener("click", () => {
  pgTabs.destroy();
  pgActiveIdxVal.textContent = "destroyed";
  pgActiveIdxEl.classList.remove("is-active");
});
