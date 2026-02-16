import Modal from "../src/components/modal/Modal.js";
import Dropdown from "../src/components/dropdown/Dropdown.js";

const modal = new Modal(document.querySelector("#exampleModal"));

document
  .querySelector("#openModalBtn")
  .addEventListener("click", () => modal.open());

const dropdownElement = document.getElementById("demoDropdown");
const dropdown = new Dropdown(dropdownElement);
dropdown.init();
