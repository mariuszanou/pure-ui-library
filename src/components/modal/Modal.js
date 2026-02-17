import BaseComponent from "../../core/BaseComponent.js";
import { getFocusableElements } from "../../core/focusableUtils.js";

let openModalCount = 0;

class Modal extends BaseComponent {
  constructor(element, options = {}) {
    super(element, options);

    this.isOpen = false;
    this.previouslyFocusedElement = null;

    // stable handler reference for focus trap
    this.handleTrapKeydown = this.handleTrapKeydown.bind(this);

    this.handleFocusIn = this.handleFocusIn.bind(this);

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
      requestAnimationFrame(() => this.trapFocus());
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

    this.eventManager.remove(document, "keydown", this.handleTrapKeydown, true);
    this.eventManager.remove(document, "focusin", this.handleFocusIn, true);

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

    const focusableElements = getFocusableElements(this.dialog);
    if (!focusableElements.length) return;

    this.firstFocusable = focusableElements[0];
    this.lastFocusable = focusableElements[focusableElements.length - 1];

    this.firstFocusable.focus();

    // Use CAPTURE so we intercept Tab reliably
    this.eventManager.add(document, "keydown", this.handleTrapKeydown, true);

    // Safety net: if focus escapes, pull it back in
    this.eventManager.add(document, "focusin", this.handleFocusIn, true);
  }

  handleFocusIn(e) {
    if (!this.isOpen) return;
    if (!this.dialog) return;

    // If focus moves outside the dialog while modal is open, bring it back
    if (!this.dialog.contains(e.target)) {
      // Recompute focusables in case the DOM changed
      const focusableElements = getFocusableElements(this.dialog);
      if (!focusableElements.length) return;

      this.firstFocusable = focusableElements[0];
      this.lastFocusable = focusableElements[focusableElements.length - 1];

      this.firstFocusable.focus();
    }
  }

  handleTrapKeydown(e) {
    if (!this.isOpen) return;
    if (e.key !== "Tab") return;

    if (!this.firstFocusable || !this.lastFocusable) return;

    const focusInsideDialog = this.dialog.contains(document.activeElement);

    // If focus somehow escapes the dialog, pull it back in
    if (!focusInsideDialog) {
      e.preventDefault();
      this.firstFocusable.focus();
      return;
    }

    // Loop focus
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
