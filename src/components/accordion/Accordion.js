import BaseComponent from "../../core/BaseComponent.js";

class Accordion extends BaseComponent {
  constructor(element, options = {}) {
    super(element, options);

    this.items = [];
    this.headers = [];
    this.panels = [];

    this.init();
  }

  get defaultOptions() {
    return {
      multiple: true, // multi-open by default ✅
      allowCollapseAll: true, // if false, at least one must stay open (single mode typically)
    };
  }

  init() {
    if (this.isInitialized) return;

    this.items = Array.from(this.element.querySelectorAll(".accordion__item"));
    this.headers = Array.from(
      this.element.querySelectorAll(".accordion__header"),
    );
    this.panels = Array.from(
      this.element.querySelectorAll(".accordion__panel"),
    );

    if (!this.items.length || !this.headers.length || !this.panels.length) {
      throw new Error(
        "Accordion: Missing required markup (.accordion__item/.accordion__header/.accordion__panel)",
      );
    }

    // Validate mapping: header aria-controls -> panel id, panel aria-labelledby -> header id
    const panelById = new Map(this.panels.map((p) => [p.id, p]));

    this.headers.forEach((header, index) => {
      const controls = header.getAttribute("aria-controls");
      if (!controls)
        throw new Error(
          `Accordion: Header at index ${index} missing aria-controls`,
        );
      if (!panelById.has(controls))
        throw new Error(
          `Accordion: aria-controls="${controls}" has no matching panel id`,
        );

      // Ensure header has id (needed for aria-labelledby)
      if (!header.id) {
        header.id = `accordion-header-${index + 1}`;
      }

      const panel = panelById.get(controls);
      if (!panel.getAttribute("aria-labelledby")) {
        panel.setAttribute("aria-labelledby", header.id);
      } else {
        // If aria-labelledby exists, ensure it matches a real header id
        const labelledBy = panel.getAttribute("aria-labelledby");
        const exists = this.headers.some((h) => h.id === labelledBy);
        if (!exists)
          throw new Error(
            `Accordion: aria-labelledby="${labelledBy}" has no matching header id`,
          );
      }

      // Ensure panel has role region (recommended for accordions)
      if (!panel.getAttribute("role")) panel.setAttribute("role", "region");
    });

    // Normalize initial state based on aria-expanded
    this.headers.forEach((header) => {
      const expanded = header.getAttribute("aria-expanded") === "true";
      const panelId = header.getAttribute("aria-controls");
      const panel = document.getElementById(panelId);
      panel.toggleAttribute("hidden", !expanded);
    });

    this.bindEvents();
    this.isInitialized = true;
  }

  bindEvents() {
    // Click + keydown on headers
    this.headers.forEach((header, index) => {
      this.eventManager.add(header, "click", () => this.toggle(index));

      this.eventManager.add(header, "keydown", (e) =>
        this.handleHeaderKeydown(e, index),
      );
    });
  }

  // ---------- Public API ----------
  open(index) {
    const header = this.headers[index];
    if (!header) return;

    // If single-open mode, close others
    if (!this.options.multiple) {
      this.headers.forEach((_, i) => {
        if (i !== index) this._setExpanded(i, false);
      });
    }

    this._setExpanded(index, true);
  }

  close(index) {
    const header = this.headers[index];
    if (!header) return;

    // If collapse all is not allowed, prevent closing last open in single-open mode
    if (!this.options.allowCollapseAll && !this.options.multiple) {
      const openCount = this.headers.filter(
        (h) => h.getAttribute("aria-expanded") === "true",
      ).length;
      const isCurrentlyOpen = header.getAttribute("aria-expanded") === "true";
      if (isCurrentlyOpen && openCount <= 1) return;
    }

    this._setExpanded(index, false);
  }

  toggle(index) {
    const header = this.headers[index];
    if (!header) return;

    const isOpen = header.getAttribute("aria-expanded") === "true";
    if (isOpen) this.close(index);
    else this.open(index);
  }

  destroy() {
    this.eventManager.removeAll();
    this.isInitialized = false;
  }

  // ---------- Internals ----------
  _setExpanded(index, expanded) {
    const header = this.headers[index];
    if (!header) return;

    const panelId = header.getAttribute("aria-controls");
    const panel = document.getElementById(panelId);
    if (!panel) return;

    header.setAttribute("aria-expanded", expanded ? "true" : "false");
    panel.toggleAttribute("hidden", !expanded);

    // Optional styling hooks
    const item = header.closest(".accordion__item");
    if (item) item.classList.toggle("is-open", expanded);
  }

  handleHeaderKeydown(e, index) {
    const { key } = e;

    switch (key) {
      case "Enter":
      case " ":
        e.preventDefault();
        this.toggle(index);
        break;

      case "ArrowDown":
        e.preventDefault();
        this._focusHeader((index + 1) % this.headers.length);
        break;

      case "ArrowUp":
        e.preventDefault();
        this._focusHeader(
          (index - 1 + this.headers.length) % this.headers.length,
        );
        break;

      case "Home":
        e.preventDefault();
        this._focusHeader(0);
        break;

      case "End":
        e.preventDefault();
        this._focusHeader(this.headers.length - 1);
        break;
    }
  }

  _focusHeader(index) {
    const header = this.headers[index];
    if (header) header.focus();
  }
}

export default Accordion;
