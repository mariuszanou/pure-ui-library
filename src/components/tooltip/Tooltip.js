import BaseComponent from "../../core/BaseComponent.js";

/**
 * Tooltip
 *
 * Usage (constructor auto-inits):
 * const tt = new Tooltip(triggerElement, {
 *   placement: 'top',
 *   offset: 8,
 *   showDelay: 150,
 *   hideDelay: 0
 * });
 *
 * Public API: show(), hide(), toggle(), destroy()
 */
class Tooltip extends BaseComponent {
  constructor(trigger, options = {}) {
    if (!trigger) throw new Error("Tooltip: trigger element is required");
    super(trigger, options);

    // state
    this.trigger = trigger;
    this.tooltip = null;
    this.isOpen = false;
    this._showTimer = null;
    this._hideTimer = null;

    // bound handlers
    this.handleMouseEnter = this.handleMouseEnter.bind(this);
    this.handleMouseLeave = this.handleMouseLeave.bind(this);
    this.handleFocusIn = this.handleFocusIn.bind(this);
    this.handleFocusOut = this.handleFocusOut.bind(this);
    this.handleKeydown = this.handleKeydown.bind(this);
    this.handleScrollOrResize = this.handleScrollOrResize.bind(this);

    this.init();
  }

  get defaultOptions() {
    return {
      placement: "top", // top | bottom | left | right
      offset: 8,
      showDelay: 150,
      hideDelay: 0,
      flip: true, // flip placement if not enough space
    };
  }

  init() {
    if (this.isInitialized) return;

    // Resolve tooltip element: prefer explicit aria-describedby, then data-tooltip attr
    const idFromDescribed = this.trigger.getAttribute("aria-describedby");
    const idFromData = this.trigger.getAttribute("data-tooltip");

    const tooltipId = idFromDescribed || idFromData;
    if (!tooltipId) {
      throw new Error(
        'Tooltip: trigger must have data-tooltip="id" or aria-describedby="id"',
      );
    }

    const tooltipEl = document.getElementById(tooltipId);
    if (!tooltipEl) {
      throw new Error(`Tooltip: no element found with id="${tooltipId}"`);
    }

    this.tooltip = tooltipEl;

    // ensure correct role and initial ARIA state
    this.tooltip.setAttribute("role", "tooltip");
    this.tooltip.setAttribute("aria-hidden", "true");

    // add simple styling hook class (CSS handles hidden/visible)
    this.tooltip.classList.remove("is-open");

    this.bindEvents();
    this.isInitialized = true;
  }

  bindEvents() {
    // Hover
    this.eventManager.add(this.trigger, "mouseenter", this.handleMouseEnter);
    this.eventManager.add(this.trigger, "mouseleave", this.handleMouseLeave);

    // Focus
    this.eventManager.add(this.trigger, "focusin", this.handleFocusIn);
    this.eventManager.add(this.trigger, "focusout", this.handleFocusOut);

    // Keyboard escape
    this.eventManager.add(this.trigger, "keydown", this.handleKeydown);

    // Clean-up on destroy/scroll/resize while open (document-level)
    // We add/remove document-level scroll/resize listeners when showing.
  }

  // ---------- Public API ----------
  show() {
    if (this.isOpen) return;

    // clear potential hide timer
    if (this._hideTimer) {
      clearTimeout(this._hideTimer);
      this._hideTimer = null;
    }

    const showAfter = Number(this.options.showDelay) || 0;

    this._showTimer = setTimeout(() => {
      this._showTimer = null;
      this._doShow();
    }, showAfter);
  }

  hide() {
    if (!this.isOpen) {
      // if show timer is pending, cancel it
      if (this._showTimer) {
        clearTimeout(this._showTimer);
        this._showTimer = null;
      }
      return;
    }

    // clear any pending show timer
    if (this._showTimer) {
      clearTimeout(this._showTimer);
      this._showTimer = null;
    }

    const hideAfter = Number(this.options.hideDelay) || 0;

    this._hideTimer = setTimeout(() => {
      this._hideTimer = null;
      this._doHide();
    }, hideAfter);
  }

  toggle() {
    if (this.isOpen) this.hide();
    else this.show();
  }

  destroy() {
    this.hide(); // ensure hidden
    this.eventManager.removeAll();
    this.isInitialized = false;
  }

  // ---------- Internals ----------
  _doShow() {
    if (!this.tooltip) return;

    this.isOpen = true;
    this.tooltip.classList.add("is-open");
    this.tooltip.setAttribute("aria-hidden", "false");
    // position on next frame to allow CSS transitions to settle
    requestAnimationFrame(() => this.position());

    // Add document-level listeners while open
    this.eventManager.add(document, "keydown", this.handleKeydown, true); // capture to catch Escape early
    this.eventManager.add(window, "scroll", this.handleScrollOrResize, true);
    this.eventManager.add(window, "resize", this.handleScrollOrResize, true);
  }

  _doHide() {
    if (!this.tooltip) return;

    this.isOpen = false;
    this.tooltip.classList.remove("is-open");
    this.tooltip.setAttribute("aria-hidden", "true");

    // remove document-level listeners
    this.eventManager.remove(document, "keydown", this.handleKeydown, true);
    this.eventManager.remove(window, "scroll", this.handleScrollOrResize, true);
    this.eventManager.remove(window, "resize", this.handleScrollOrResize, true);
  }

  // Positioning with simple flip fallback
  position() {
    if (!this.tooltip || !this.trigger) return;

    const placement = this.options.placement || "top";
    const offset = Number(this.options.offset) || 8;

    const triggerRect = this.trigger.getBoundingClientRect();
    const ttRect = this.tooltip.getBoundingClientRect();
    const viewportWidth = document.documentElement.clientWidth;
    const viewportHeight = document.documentElement.clientHeight;

    // candidate positions
    const positions = this._buildPositionCandidates(
      placement,
      triggerRect,
      ttRect,
      offset,
    );

    // choose first that fits; if none, use first candidate
    let chosen = positions[0];
    for (const pos of positions) {
      const fitsHorizontally =
        pos.left >= 0 && pos.left + ttRect.width <= viewportWidth;
      const fitsVertically =
        pos.top >= 0 && pos.top + ttRect.height <= viewportHeight;
      if (fitsHorizontally && fitsVertically) {
        chosen = pos;
        break;
      }
    }

    // apply transform
    this.tooltip.style.left = `${Math.round(chosen.left + window.scrollX)}px`;
    this.tooltip.style.top = `${Math.round(chosen.top + window.scrollY)}px`;
  }

  _buildPositionCandidates(preferred, triggerRect, ttRect, offset) {
    const centerX = triggerRect.left + triggerRect.width / 2;
    const centerY = triggerRect.top + triggerRect.height / 2;

    const candidates = [];

    // top
    candidates.push({
      placement: "top",
      left: centerX - ttRect.width / 2,
      top: triggerRect.top - ttRect.height - offset,
    });

    // bottom
    candidates.push({
      placement: "bottom",
      left: centerX - ttRect.width / 2,
      top: triggerRect.bottom + offset,
    });

    // left
    candidates.push({
      placement: "left",
      left: triggerRect.left - ttRect.width - offset,
      top: centerY - ttRect.height / 2,
    });

    // right
    candidates.push({
      placement: "right",
      left: triggerRect.right + offset,
      top: centerY - ttRect.height / 2,
    });

    // Sort so preferred placement is first
    candidates.sort((a, b) =>
      a.placement === preferred ? -1 : b.placement === preferred ? 1 : 0,
    );

    return candidates;
  }

  // ---------- Event handlers ----------
  handleMouseEnter() {
    this.show();
  }

  handleMouseLeave() {
    this.hide();
  }

  handleFocusIn() {
    this.show();
  }

  handleFocusOut() {
    this.hide();
  }

  handleKeydown(e) {
    if (e.key === "Escape" || e.key === "Esc") {
      // hide on Escape
      if (this.isOpen) {
        this.hide();
      } else {
        // if not open and trigger gets Escape, do nothing
      }
    }
  }

  handleScrollOrResize() {
    // conservatively hide tooltip on scroll/resize (simple)
    if (this.isOpen) {
      this._doHide();
    }
  }
}

export default Tooltip;
