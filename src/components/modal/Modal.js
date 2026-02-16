import BaseComponent from "../../core/BaseComponent.js";

let openModalCount = 0;

class Modal extends BaseComponent {
  constructor(element, options = {}) {
    super(element, options);

    this.isOpen = false;
    this.previouslyFocusedElement = null;

    // stable handler reference for focus trap
    this.handleTrapKeydown = this.handleTrapKeydown.bind(this);

    this.init();
  }

  get defaultOptions() {
    return {
      closeOnEsc: true,
      closeOnOverlayClick: true,
      trapFocus: true,
    };
  }

  init() {
    if (this.isInitialized) return;

    this.overlay = this.element.querySelector(".modal__overlay");
    if (!this.overlay) {
      console.warn("Modal: .modal__overlay not found (optional)", this.element);
    }

    this.dialog = this.element.querySelector(".modal__dialog");
    if (!this.dialog) {
      throw new Error("Modal: Missing required .modal__dialog");
    }

    this.closeButton = this.element.querySelector(".modal__close");

    this.bindEvents();
    this.isInitialized = true;
  }

  bindEvents() {
    if (this.closeButton) {
      this.eventManager.add(this.closeButton, "click", () => this.close());
    }

    if (this.overlay && this.options.closeOnOverlayClick) {
      this.eventManager.add(this.overlay, "click", () => this.close());
    }

    if (this.options.closeOnEsc) {
      this.eventManager.add(document, "keydown", (e) => {
        if (e.key === "Escape" && this.isOpen) {
          this.close();
        }
      });
    }
  }

  open() {
    if (this.isOpen) return;

    this.previouslyFocusedElement = document.activeElement;

    this.element.classList.add("is-open");
    this.element.setAttribute("aria-hidden", "false");

    if (openModalCount === 0) {
      this.lockBodyScroll();
    }

    openModalCount++;
    this.isOpen = true;

    if (this.options.trapFocus) {
      this.trapFocus();
    }
  }

  close() {
    if (!this.isOpen) return;

    this.element.classList.remove("is-open");
    this.element.setAttribute("aria-hidden", "true");

    openModalCount = Math.max(0, openModalCount - 1);
    if (openModalCount === 0) {
      this.unlockBodyScroll();
    }

    // Remove focus trap listener only (instead of removeAll + rebind)
    if (this.dialog) {
      this.eventManager.remove(this.dialog, "keydown", this.handleTrapKeydown);
    }

    this.firstFocusable = null;
    this.lastFocusable = null;

    this.restoreFocus();
    this.isOpen = false;
  }

  lockBodyScroll() {
    this.scrollPosition = window.pageYOffset;
    document.body.style.top = `-${this.scrollPosition}px`;
    document.body.classList.add("modal-open");
  }

  unlockBodyScroll() {
    document.body.classList.remove("modal-open");
    document.body.style.top = "";
    window.scrollTo(0, this.scrollPosition || 0);
  }

  trapFocus() {
    if (!this.dialog) return;

    const focusableSelectors = `
    a[href],
    button:not([disabled]),
    textarea,
    input,
    select,
    [tabindex]:not([tabindex="-1"])
  `;

    const focusableElements = this.dialog.querySelectorAll(focusableSelectors);
    if (!focusableElements.length) return;

    this.firstFocusable = focusableElements[0];
    this.lastFocusable = focusableElements[focusableElements.length - 1];

    this.firstFocusable.focus();

    // Add trap listener only while open
    this.eventManager.add(this.dialog, "keydown", this.handleTrapKeydown);
  }

  handleTrapKeydown(e) {
    if (e.key !== "Tab") return;
    if (!this.firstFocusable || !this.lastFocusable) return;

    if (e.shiftKey && document.activeElement === this.firstFocusable) {
      e.preventDefault();
      this.lastFocusable.focus();
    } else if (!e.shiftKey && document.activeElement === this.lastFocusable) {
      e.preventDefault();
      this.firstFocusable.focus();
    }
  }

  restoreFocus() {
    if (this.previouslyFocusedElement) {
      this.previouslyFocusedElement.focus();
      this.previouslyFocusedElement = null;
    }
  }

  destroy() {
    // close without forcing focus, then remove all listeners
    if (this.isOpen) this.close();
    this.eventManager.removeAll();
    this.isInitialized = false;
  }
}

export default Modal;
