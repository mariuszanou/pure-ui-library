import Modal from "../src/components/modal/Modal.js";
import Dropdown from "../src/components/dropdown/Dropdown.js";
import Tabs from "../src/components/tabs/Tabs.js";
import Tooltip from "../src/components/tooltip/Tooltip.js";

// Modal
const modal = new Modal(document.querySelector("#exampleModal"));

document
  .querySelector("#openModalBtn")
  .addEventListener("click", () => modal.open());

// Dropdown
const dropdownElement = document.getElementById("demoDropdown");
const dropdown = new Dropdown(dropdownElement);
dropdown.init();

// Tabs
const tabsEl = document.getElementById("profileTabs");
const tabsElAuto = document.getElementById("accountTabs");

// Manual activation (default): arrows move focus, Enter/Space activates
const tabs = new Tabs(tabsEl, { activation: "manual" });

// Auto activation instead, use:
const tabsAuto = new Tabs(tabsElAuto, { activation: "auto" });

// Tooltip
// Initialize all triggers on the page
document.querySelectorAll("[data-tooltip]").forEach((el) => {
  // default options; you can pass placement etc.
  new Tooltip(el, {
    placement: "top",
    offset: 8,
    showDelay: 140,
    hideDelay: 40,
  });
});
