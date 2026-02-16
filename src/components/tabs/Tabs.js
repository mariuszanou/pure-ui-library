import BaseComponent from "../../core/BaseComponent.js";

class Tabs extends BaseComponent {
  constructor(element, options = {}) {
    super(element, options);

    this.activeIndex = 0;
    this.tablist = null;
    this.tabs = [];
    this.panels = [];

    this.init();
  }

  get defaultOptions() {
    return {
      activation: "manual", // "manual" | "auto"
    };
  }

  init() {
    if (this.isInitialized) return;

    this.tablist = this.element.querySelector('[role="tablist"]');
    this.tabs = Array.from(this.element.querySelectorAll('[role="tab"]'));
    this.panels = Array.from(
      this.element.querySelectorAll('[role="tabpanel"]'),
    );

    if (!this.tablist || !this.tabs.length || !this.panels.length) {
      throw new Error("Tabs: Missing required markup");
    }

    // --- Validate tab ↔ panel wiring (aria-controls ↔ panel id) ---
    const panelById = new Map(this.panels.map((p) => [p.id, p]));

    this.tabs.forEach((tab, i) => {
      const controls = tab.getAttribute("aria-controls");
      if (!controls) {
        throw new Error(`Tabs: Tab at index ${i} is missing aria-controls`);
      }
      if (!panelById.has(controls)) {
        throw new Error(
          `Tabs: aria-controls="${controls}" has no matching panel id`,
        );
      }
    });

    this.panels.forEach((panel) => {
      const labelledBy = panel.getAttribute("aria-labelledby");
      if (!labelledBy) {
        throw new Error(`Tabs: Panel "${panel.id}" is missing aria-labelledby`);
      }
      const tabExists = this.tabs.some((t) => t.id === labelledBy);
      if (!tabExists) {
        throw new Error(
          `Tabs: aria-labelledby="${labelledBy}" has no matching tab id`,
        );
      }
    });

    // Determine initial active tab
    let selectedIndex = this.tabs.findIndex(
      (t) => t.getAttribute("aria-selected") === "true",
    );

    // Default to 0 if none explicitly selected
    if (selectedIndex < 0) {
      selectedIndex = 0;
    }

    // If selected tab is disabled, find first enabled tab
    if (this.isTabDisabled(this.tabs[selectedIndex])) {
      selectedIndex = this.tabs.findIndex((t) => !this.isTabDisabled(t));
    }

    // If no enabled tabs exist, fail early
    if (selectedIndex < 0) {
      throw new Error(
        "Tabs: All tabs are disabled. At least one tab must be enabled.",
      );
    }

    this.activeIndex = selectedIndex;

    // Normalize full state
    this.activate(this.activeIndex, { focus: false });

    this.bindEvents();
    this.isInitialized = true;
  }

  bindEvents() {
    // Click activation

    this.tabs.forEach((tab, index) => {
      this.eventManager.add(tab, "click", () => {
        if (this.isTabDisabled(tab)) return;
        this.activate(index);
      });
    });

    // Keyboard navigation on tablist (or tabs)
    this.eventManager.add(this.tablist, "keydown", (e) =>
      this.handleKeydown(e),
    );
  }

  isTabDisabled(tab) {
    return (
      tab.hasAttribute("disabled") ||
      tab.getAttribute("aria-disabled") === "true"
    );
  }

  findNextEnabledIndex(fromIndex, direction) {
    const len = this.tabs.length;
    let i = fromIndex;

    for (let step = 0; step < len; step++) {
      i = (i + direction + len) % len;
      if (!this.isTabDisabled(this.tabs[i])) return i;
    }

    return fromIndex; // if all disabled, fall back
  }

  activate(index, { focus = true } = {}) {
    if (index < 0 || index >= this.tabs.length) return;
    if (this.isTabDisabled(this.tabs[index])) return;

    this.activeIndex = index;

    this.tabs.forEach((tab, i) => {
      const isActive = i === index;
      const disabled = this.isTabDisabled(tab);

      tab.setAttribute("aria-selected", isActive ? "true" : "false");
      tab.setAttribute("tabindex", isActive && !disabled ? "0" : "-1");
    });

    // Show/hide panels based on aria-controls mapping
    this.panels.forEach((panel) => {
      const tabForPanel = this.tabs.find(
        (t) => t.getAttribute("aria-controls") === panel.id,
      );
      const isActivePanel = tabForPanel === this.tabs[index];
      panel.toggleAttribute("hidden", !isActivePanel);
    });

    if (focus) {
      this.tabs[index].focus();
    }
  }

  focusTab(index) {
    if (index < 0 || index >= this.tabs.length) return;
    this.tabs[index].focus();
  }

  handleKeydown(e) {
    const { key } = e;

    const currentIndex = this.tabs.findIndex(
      (t) => t === document.activeElement,
    );
    const focusIndex = currentIndex >= 0 ? currentIndex : this.activeIndex;

    let nextIndex = focusIndex;

    switch (key) {
      case "ArrowRight":
      case "ArrowDown":
        e.preventDefault();
        nextIndex = this.findNextEnabledIndex(focusIndex, +1);
        if (this.options.activation === "auto") this.activate(nextIndex);
        else this.focusTab(nextIndex);
        break;

      case "ArrowLeft":
      case "ArrowUp":
        e.preventDefault();
        nextIndex = this.findNextEnabledIndex(focusIndex, -1);
        if (this.options.activation === "auto") this.activate(nextIndex);
        else this.focusTab(nextIndex);
        break;

      case "Home":
        e.preventDefault();
        nextIndex = this.tabs.findIndex((t) => !this.isTabDisabled(t));
        if (nextIndex === -1) return;
        if (this.options.activation === "auto") this.activate(nextIndex);
        else this.focusTab(nextIndex);
        break;

      case "End":
        e.preventDefault();
        nextIndex = [...this.tabs]
          .map((t, i) => (!this.isTabDisabled(t) ? i : -1))
          .filter((i) => i !== -1)
          .pop();
        if (nextIndex === undefined) return;
        if (this.options.activation === "auto") this.activate(nextIndex);
        else this.focusTab(nextIndex);
        break;

      case "Enter":
      case " ":
        // Only relevant for manual activation
        if (this.options.activation === "manual") {
          e.preventDefault();
          const idx = currentIndex >= 0 ? currentIndex : this.activeIndex;
          this.activate(idx);
        }
        break;
    }
  }

  destroy() {
    this.eventManager.removeAll();
    this.isInitialized = false;
  }
}

export default Tabs;
