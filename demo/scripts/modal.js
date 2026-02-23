import Modal from "../../src/components/modal/Modal.js";
/* ── Wire everything up ─────────────────────────────────── */

const modalBasic = new Modal(document.querySelector("#modalBasic"));
const modalForm = new Modal(document.querySelector("#modalForm"));
const modalDanger = new Modal(document.querySelector("#modalDanger"));
const modalSticky = new Modal(document.querySelector("#modalSticky"), {
  closeOnOverlayClick: false,
});
const modalNoEsc = new Modal(document.querySelector("#modalNoEsc"), {
  closeOnEsc: false,
});
const modalScroll = new Modal(document.querySelector("#modalScroll"));

// §1 triggers
document
  .getElementById("openBasic")
  .addEventListener("click", () => modalBasic.open());
document
  .getElementById("openForm")
  .addEventListener("click", () => modalForm.open());
document
  .getElementById("openDanger")
  .addEventListener("click", () => modalDanger.open());
document
  .getElementById("openSticky")
  .addEventListener("click", () => modalSticky.open());
document
  .getElementById("openNoEsc")
  .addEventListener("click", () => modalNoEsc.open());
document
  .getElementById("openScroll")
  .addEventListener("click", () => modalScroll.open());

// §2 — programmatic control
const pgModal = new Modal(document.querySelector("#modalProgrammatic"));

const stateIndicator = document.getElementById("stateIndicator");
const stateValue = document.getElementById("stateValue");

function updateStateUI() {
  stateValue.textContent = String(pgModal.isOpen);
  stateIndicator.classList.toggle("is-open", pgModal.isOpen);
}

document.getElementById("pgOpen").addEventListener("click", () => {
  pgModal.open();
  updateStateUI();
  // also update after close (via any method)
  const orig = pgModal.close.bind(pgModal);
  pgModal.close = function () {
    orig();
    updateStateUI();
  };
});

document.getElementById("pgClose").addEventListener("click", () => {
  pgModal.close();
  updateStateUI();
});

document.getElementById("pgDestroy").addEventListener("click", () => {
  pgModal.destroy();
  updateStateUI();
  stateValue.textContent = "destroyed";
  stateIndicator.classList.remove("is-open");
});
