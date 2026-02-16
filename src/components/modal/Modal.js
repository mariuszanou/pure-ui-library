import BaseComponent from "../../core/BaseComponent.js";

let openModalCount = 0;

class Modal extends BaseComponent {
  constructor(element, options = {}) {
    super(element, options);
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
    this.isOpen = false;
    this.previouslyFocusedElement = null;

    this.overlay = this.element.querySelector(".modal__overlay");

    if (!this.overlay) {
      console.warn("Modal: .modal__overlay not found", this.element);
    }

    this.dialog = this.element.querySelector(".modal__dialog");

    if (!this.dialog) {
      console.warn("Modal: .modal__dialog not found", this.element);
      return;
    }

    this.closeButton = this.element.querySelector(".modal__close");

    super.init();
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
      //   document.body.style.overflow = "hidden";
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

    this.restoreFocus();
    this.isOpen = false;

    this.eventManager.removeAll();
    this.bindEvents();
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
    if (!this.dialog) return; // ✅ prevents crash if markup is invalid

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

    const first = focusableElements[0];
    const last = focusableElements[focusableElements.length - 1];

    first.focus();

    this.eventManager.add(this.dialog, "keydown", (e) => {
      if (e.key !== "Tab") return;

      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    });
  }

  restoreFocus() {
    if (this.previouslyFocusedElement) {
      this.previouslyFocusedElement.focus();
      this.previouslyFocusedElement = null;
    }
  }

  destroy() {
    if (this.isOpen) {
      this.close();
    }
    super.destroy();
  }
}

export default Modal;
