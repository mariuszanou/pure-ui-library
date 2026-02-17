import Modal from "../src/components/modal/Modal.js";
import Dropdown from "../src/components/dropdown/Dropdown.js";
import Tabs from "../src/components/tabs/Tabs.js";
import Tooltip from "../src/components/tooltip/Tooltip.js";
import toast from "../src/components/toast/Toast.js";
import Accordion from "../src/components/accordion/Accordion.js";

// Modal
const modalEl = document.querySelector("#exampleModal");

if (modalEl) {
  const modal = new Modal(modalEl);

  document
    .querySelector("#openModalBtn")
    .addEventListener("click", () => modal.open());
}

// Dropdown
const dropdownElement = document.getElementById("demoDropdown");

if (dropdownElement) {
  const dropdown = new Dropdown(dropdownElement);
  dropdown.init();
}

// Tabs
const tabsEl = document.getElementById("profileTabs");
const tabsElAuto = document.getElementById("accountTabs");

if (tabsEl && tabsElAuto) {
  // Manual activation (default): arrows move focus, Enter/Space activates
  const tabs = new Tabs(tabsEl, { activation: "manual" });

  // Auto activation instead, use:
  const tabsAuto = new Tabs(tabsElAuto, { activation: "auto" });
}

// Tooltip
// Initialize all triggers on the page
const tooltips = document.querySelectorAll("[data-tooltip]");
if (tooltips.length > 0) {
  tooltips.forEach((el) => {
    // default options; you can pass placement etc.
    new Tooltip(el, {
      placement: "top",
      offset: 8,
      showDelay: 140,
      hideDelay: 40,
    });
  });
}

// Toast
const toastComponent = document.querySelector(".toast-component");

if (toastComponent) {
  document.getElementById("btn-default").addEventListener("click", () => {
    toast.show("Saved.");
  });

  document.getElementById("btn-success").addEventListener("click", () => {
    toast.success("Success!", { title: "Saved" });
  });

  document.getElementById("btn-info").addEventListener("click", () => {
    toast.info("Connected to server.", { title: "Online" });
  });

  document.getElementById("btn-warning").addEventListener("click", () => {
    toast.warning("Low disk space.", { title: "Warning", duration: 6000 });
  });

  document.getElementById("btn-error").addEventListener("click", () => {
    toast.error("Save failed.", { title: "Error" });
  });

  document.getElementById("btn-sticky").addEventListener("click", () => {
    const id = toast.show("Uploading…", { title: "Upload", duration: 0 });
    setTimeout(() => {
      toast.update(id, {
        message: "Upload complete.",
        variant: "success",
        duration: 2500,
      });
    }, 1500);
  });

  document.getElementById("btn-clear").addEventListener("click", () => {
    toast.clear();
  });
}

// Accordion
const accordionEl = document.getElementById("faqAccordion");

if (accordionEl) {
  new Accordion(accordionEl, {
    multiple: true,
  });
}
