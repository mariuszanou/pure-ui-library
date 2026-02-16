import BaseComponent from "../../core/BaseComponent.js";
import EventManager from "../../core/EventManager.js";

class Dropdown extends BaseComponent {
  constructor(element, options = {}) {
    super(element, options);

    this.isOpen = false;
    this.activeIndex = -1;

    this.toggle = null;
    this.menu = null;
    this.items = [];

    this.handleDocumentClick = this.handleDocumentClick.bind(this);

    this.init();
  }

  init() {
    if (this.isInitialized) return;

    this.toggle = this.element.querySelector(".dropdown__toggle");
    this.menu = this.element.querySelector(".dropdown__menu");

    if (!this.toggle || !this.menu) {
      throw new Error("Dropdown: Missing required markup");
    }

    this.items = Array.from(this.menu.querySelectorAll('[role="menuitem"]'));

    this.items.forEach((item) => item.setAttribute("tabindex", "-1"));

    this.bindEvents();
    this.isInitialized = true;
  }

  bindEvents() {
    this.eventManager.add(this.toggle, "click", () => this.toggleMenu());

    this.eventManager.add(this.toggle, "keydown", (e) =>
      this.handleToggleKeydown(e),
    );

    this.eventManager.add(this.menu, "keydown", (e) =>
      this.handleMenuKeydown(e),
    );

    this.items.forEach((item, index) => {
      this.eventManager.add(item, "click", () => {
        this.activeIndex = index;
        this.close();
      });
    });
  }

  toggleMenu() {
    this.isOpen ? this.close() : this.open(0);
  }

  open(startIndex = 0) {
    if (this.isOpen) return;

    this.isOpen = true;
    this.activeIndex = startIndex;

    this.element.classList.add("is-open");
    this.toggle.setAttribute("aria-expanded", "true");

    this.updateTabindex();
    this.items[this.activeIndex].focus();

    this.eventManager.add(document, "click", this.handleDocumentClick);
  }

  close(returnFocus = true) {
    if (!this.isOpen) return;

    this.isOpen = false;
    this.activeIndex = -1;

    this.element.classList.remove("is-open");
    this.toggle.setAttribute("aria-expanded", "false");

    this.items.forEach((item) => item.setAttribute("tabindex", "-1"));

    this.eventManager.remove(document, "click", this.handleDocumentClick);

    if (returnFocus) {
      this.toggle.focus();
    }
  }

  updateTabindex() {
    this.items.forEach((item, index) => {
      item.setAttribute("tabindex", index === this.activeIndex ? "0" : "-1");
    });
  }

  moveNext() {
    this.activeIndex = (this.activeIndex + 1) % this.items.length;

    this.updateTabindex();
    this.items[this.activeIndex].focus();
  }

  movePrevious() {
    this.activeIndex =
      (this.activeIndex - 1 + this.items.length) % this.items.length;

    this.updateTabindex();
    this.items[this.activeIndex].focus();
  }

  handleToggleKeydown(e) {
    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        this.open(0);
        break;

      case "ArrowUp":
        e.preventDefault();
        this.open(this.items.length - 1);
        break;

      case "Enter":
      case " ":
        e.preventDefault();
        this.open(0);
        break;
    }
  }

  handleMenuKeydown(e) {
    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        this.moveNext();
        break;

      case "ArrowUp":
        e.preventDefault();
        this.movePrevious();
        break;

      case "Home":
        e.preventDefault();
        this.activeIndex = 0;
        this.updateTabindex();
        this.items[0].focus();
        break;

      case "End":
        e.preventDefault();
        this.activeIndex = this.items.length - 1;
        this.updateTabindex();
        this.items[this.activeIndex].focus();
        break;

      case "Escape":
        e.preventDefault();
        this.close();
        break;

      case "Tab":
        this.close(false);
        break;
    }
  }

  handleDocumentClick(e) {
    if (!this.element.contains(e.target)) {
      this.close(false);
    }
  }

  destroy() {
    this.close(false);
    this.eventManager.removeAll();
  }
}

export default Dropdown;
