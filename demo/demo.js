import Modal from "../src/components/modal/Modal.js";

const modal = new Modal(document.querySelector("#exampleModal"));

document
  .querySelector("#openModalBtn")
  .addEventListener("click", () => modal.open());
