import Dropdown from "../../src/components/dropdown/Dropdown.js";

/* ─────────────────────────────────────────────────────────
         Helper: patch open() to defer focus by one rAF so that
         visibility:hidden items are visible before .focus() fires.
         Applied to every instance after construction.
      ───────────────────────────────────────────────────────── */
function applyFocusFix(instance) {
  const origOpen = instance.open.bind(instance);
  instance.open = function (startIndex = 0) {
    if (instance.isOpen) return;
    // Run everything except focus synchronously
    instance.isOpen = true;
    instance.activeIndex = startIndex;
    instance.element.classList.add("is-open");
    instance.toggle.setAttribute("aria-expanded", "true");
    instance.updateTabindex();
    // Add document listener (replicate original)
    instance.eventManager.add(document, "click", instance.handleDocumentClick);
    // Defer focus until menu is visibility:visible
    requestAnimationFrame(() => {
      instance.items[instance.activeIndex]?.focus();
    });
  };
}

/* ─────────────────────────────────────────────────────────
         Helper: patch open/close/item-clicks to intercept calls
         and run a callback. Used for the state bar and event log.
      ───────────────────────────────────────────────────────── */
function observe(instance, { onOpen, onClose, onSelect } = {}) {
  const origOpen = instance.open.bind(instance);
  const origClose = instance.close.bind(instance);

  instance.open = function (startIndex = 0) {
    origOpen(startIndex);
    onOpen?.({ startIndex });
  };

  instance.close = function (returnFocus = true) {
    origClose(returnFocus);
    onClose?.({ returnFocus });
  };

  // Patch each item's click to detect selection.
  // We wrap the menu keydown + item clicks by observing the menu element.
  instance.items.forEach((item, index) => {
    item.addEventListener("click", () => {
      onSelect?.({ index, label: item.textContent.trim() });
    });
  });
}

/* ── §1 — variant demos ──────────────────────────────────── */
["dd1", "dd2", "dd3", "dd4", "dd5", "dd6"].forEach((id) => {
  const dd = new Dropdown(document.getElementById(id));
  applyFocusFix(dd);
});

/* Focus helper for dd6 */
document.getElementById("dd6FocusHelper").addEventListener("click", () => {
  document.getElementById("dd6Toggle").focus();
});

/* ── §2 — programmatic control ───────────────────────────── */
const pgDd = new Dropdown(document.getElementById("ddPg"));
applyFocusFix(pgDd);

const pgIsOpenEl = document.getElementById("pgIsOpen");
const pgIsOpenVal = document.getElementById("pgIsOpenVal");
const pgActiveIdxEl = document.getElementById("pgActiveIdx");
const pgActiveIdxVal = document.getElementById("pgActiveIdxVal");

function updatePgState() {
  pgIsOpenVal.textContent = String(pgDd.isOpen);
  pgActiveIdxVal.textContent = String(pgDd.activeIndex);
  pgIsOpenEl.classList.toggle("is-open", pgDd.isOpen);
  pgActiveIdxEl.classList.toggle("is-open", pgDd.activeIndex >= 0);
}

observe(pgDd, {
  onOpen: () => updatePgState(),
  onClose: () => updatePgState(),
});

document.getElementById("pgOpen0").addEventListener("click", (e) => {
  e.stopPropagation();
  pgDd.open(0);
});
document.getElementById("pgOpen2").addEventListener("click", (e) => {
  e.stopPropagation();
  pgDd.open(2);
});
document.getElementById("pgToggle").addEventListener("click", (e) => {
  e.stopPropagation();
  pgDd.toggleMenu();
  updatePgState();
});
document.getElementById("pgClose").addEventListener("click", (e) => {
  e.stopPropagation();
  pgDd.close();
});
document.getElementById("pgCloseNoFocus").addEventListener("click", (e) => {
  e.stopPropagation();
  pgDd.close(false);
});
document.getElementById("pgDestroy").addEventListener("click", (e) => {
  e.stopPropagation();
  pgDd.destroy();
  pgIsOpenVal.textContent = "destroyed";
  pgActiveIdxVal.textContent = "—";
  pgIsOpenEl.classList.remove("is-open");
  pgActiveIdxEl.classList.remove("is-open");
});

/* ── §3 — event log ──────────────────────────────────────── */
const logDd = new Dropdown(document.getElementById("ddLog"));
applyFocusFix(logDd);

const logList = document.getElementById("logList");

function addLogEntry(event, data) {
  // Remove empty-state placeholder if present
  const empty = document.getElementById("logEmpty");
  if (empty) empty.remove();

  const now = new Date();
  const time = `${String(now.getMinutes()).padStart(2, "0")}:${String(now.getSeconds()).padStart(2, "0")}.${String(now.getMilliseconds()).padStart(3, "0")}`;
  const li = document.createElement("li");
  li.className = "event-log__item";
  li.innerHTML = `<span class="event-log__time">${time}</span><span class="event-log__event">${event}</span><span class="event-log__data">${data}</span>`;
  logList.prepend(li);
  while (logList.children.length > 20) logList.removeChild(logList.lastChild);
}

observe(logDd, {
  onOpen: ({ startIndex }) => addLogEntry("open", `startIndex: ${startIndex}`),
  onClose: ({ returnFocus }) =>
    addLogEntry("close", `returnFocus: ${returnFocus}`),
  onSelect: ({ index, label }) =>
    addLogEntry("select", `"${label}" (index ${index})`),
});

document.getElementById("clearLog").addEventListener("click", () => {
  logList.innerHTML =
    '<li class="event-log__empty" id="logEmpty">Interact with the dropdown above…</li>';
});
