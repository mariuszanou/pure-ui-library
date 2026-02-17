import EventManager from "../../core/EventManager.js";

function uid() {
  return `t_${Date.now()}_${Math.random().toString(16).slice(2, 8)}`;
}

function clampPlacement(placement) {
  const allowed = new Set([
    "top-right",
    "top-left",
    "bottom-right",
    "bottom-left",
  ]);
  return allowed.has(placement) ? placement : "top-right";
}

function normalizeOptions(input, managerDefaults) {
  const opts = { ...managerDefaults, ...(input || {}) };

  // If user passes a string to show(), it becomes message by default.
  if (typeof opts.message !== "string") opts.message = "";
  if (typeof opts.title !== "string") opts.title = "";

  // Normalize
  opts.variant = opts.variant || "default";
  opts.duration = Number.isFinite(opts.duration)
    ? opts.duration
    : managerDefaults.duration;
  opts.dismissible = opts.dismissible !== false; // default true
  opts.placement = clampPlacement(opts.placement || managerDefaults.placement);
  opts.announce =
    opts.announce || (opts.variant === "error" ? "assertive" : "polite");

  return opts;
}

export default class ToastManager {
  constructor(options = {}) {
    this.defaults = {
      placement: "top-right",
      maxVisible: 3,
      duration: 4000,
      offset: 8,
      ...options,
    };

    this.eventManager = new EventManager();

    // placement -> { container, visible: [], queue: [] }
    this.stacks = new Map();

    // id -> toast record { id, opts, el, timers, placement }
    this.registry = new Map();
  }

  // ---------- Public API ----------
  show(messageOrOptions, maybeOptions = {}) {
    const base =
      typeof messageOrOptions === "string"
        ? { message: messageOrOptions, ...maybeOptions }
        : { ...(messageOrOptions || {}) };

    const id = uid();
    const opts = normalizeOptions(base, this.defaults);

    const record = {
      id,
      opts,
      el: null,
      placement: opts.placement,
      _dismissTimer: null,
      _pausedRemaining: null,
      _pausedAt: null,
      _createdAt: Date.now(),
    };

    this.registry.set(id, record);

    const stack = this._getStack(opts.placement);
    if (stack.visible.length < this.defaults.maxVisible) {
      this._mount(record);
    } else {
      stack.queue.push(record);
    }

    return id;
  }

  update(id, partial = {}) {
    const record = this.registry.get(id);
    if (!record) return;

    record.opts = normalizeOptions(
      { ...record.opts, ...partial },
      this.defaults,
    );

    // If placement changed, move it (visible or queued)
    if (record.opts.placement !== record.placement) {
      this._moveToPlacement(record, record.opts.placement);
      return;
    }

    // Update live DOM if mounted
    if (record.el) {
      this._renderInto(record.el, record.opts, record.id);
      this._applyA11y(record);
      this._restartTimer(record);
    }
  }

  dismiss(id) {
    const record = this.registry.get(id);
    if (!record) return;

    // If queued, remove from queue and registry immediately
    if (!record.el) {
      const stack = this._getStack(record.placement);
      stack.queue = stack.queue.filter((r) => r.id !== id);
      this.registry.delete(id);
      return;
    }

    this._unmount(record);
  }

  clear(placement) {
    if (placement) {
      const p = clampPlacement(placement);
      const stack = this._getStack(p);

      // visible
      [...stack.visible].forEach((r) => this.dismiss(r.id));
      // queued
      stack.queue.forEach((r) => this.registry.delete(r.id));
      stack.queue = [];
      return;
    }

    // all stacks
    for (const [p] of this.stacks) {
      this.clear(p);
    }
  }

  // ---------- Internals ----------
  _getStack(placement) {
    const p = clampPlacement(placement);

    if (!this.stacks.has(p)) {
      const container = this._createContainer(p);
      this.stacks.set(p, { container, visible: [], queue: [] });
    }

    return this.stacks.get(p);
  }

  _createContainer(placement) {
    const container = document.createElement("div");
    container.className = `toast-stack toast-stack--${placement}`;
    container.dataset.toastStack = placement;

    // Live region for announcements
    container.setAttribute("aria-live", "polite");
    container.setAttribute("aria-relevant", "additions text");

    document.body.appendChild(container);
    return container;
  }

  _mount(record) {
    const stack = this._getStack(record.placement);

    const el = document.createElement("div");
    record.el = el;

    this._renderInto(el, record.opts, record.id);
    this._applyA11y(record);

    stack.container.appendChild(el);
    stack.visible.push(record);

    // Show animation hook
    requestAnimationFrame(() => {
      el.classList.add("is-open");
    });

    // Interaction: pause on hover
    this.eventManager.add(el, "mouseenter", () => this._pauseTimer(record));
    this.eventManager.add(el, "mouseleave", () => this._resumeTimer(record));

    // Close button (if present)
    const closeBtn = el.querySelector(".toast__close");
    if (closeBtn) {
      this.eventManager.add(closeBtn, "click", () => this.dismiss(record.id));
    }

    // Auto-dismiss
    this._startTimer(record);
  }

  _unmount(record) {
    const stack = this._getStack(record.placement);

    // stop timer
    this._clearTimer(record);

    // Animate out then remove
    record.el.classList.add("is-leaving");
    record.el.classList.remove("is-open");

    const elToRemove = record.el;
    record.el = null;

    // Remove from visible list now (so next can mount immediately)
    stack.visible = stack.visible.filter((r) => r.id !== record.id);

    // After animation, remove DOM node
    const removeAfter = 180; // keep in sync with CSS transition
    setTimeout(() => {
      if (elToRemove && elToRemove.parentNode)
        elToRemove.parentNode.removeChild(elToRemove);
    }, removeAfter);

    // Remove from registry
    this.registry.delete(record.id);

    // Mount next queued toast (if any)
    if (stack.queue.length) {
      const next = stack.queue.shift();
      // If it was updated/cleared, it may have been removed already
      if (next && this.registry.has(next.id)) this._mount(next);
    }
  }

  _renderInto(el, opts, id) {
    const variantClass = `toast--${opts.variant || "default"}`;

    el.className = `toast ${variantClass}`;
    el.dataset.toastId = id;

    const titleHtml = opts.title
      ? `<div class="toast__title">${this._escape(opts.title)}</div>`
      : "";

    const msg = opts.message || "";
    const messageHtml = msg
      ? `<div class="toast__message">${this._escape(msg)}</div>`
      : "";

    const closeHtml = opts.dismissible
      ? `<button class="toast__close" type="button" aria-label="Dismiss notification">×</button>`
      : "";

    el.innerHTML = `
      <div class="toast__body">
        ${titleHtml}
        ${messageHtml}
      </div>
      ${closeHtml}
    `;
  }

  _applyA11y(record) {
    const { opts, el } = record;
    if (!el) return;

    // Role choice: status by default, alert for error/assertive
    const isAssertive =
      opts.announce === "assertive" || opts.variant === "error";
    el.setAttribute("role", isAssertive ? "alert" : "status");

    // Set live politeness on container (per placement stack)
    const stack = this._getStack(record.placement);
    stack.container.setAttribute(
      "aria-live",
      isAssertive ? "assertive" : "polite",
    );
  }

  _startTimer(record) {
    const duration = Number(record.opts.duration) || 0;
    if (duration <= 0) return;

    record._pausedRemaining = duration;
    record._pausedAt = Date.now();

    record._dismissTimer = setTimeout(() => {
      this.dismiss(record.id);
    }, duration);
  }

  _restartTimer(record) {
    this._clearTimer(record);
    this._startTimer(record);
  }

  _clearTimer(record) {
    if (record._dismissTimer) {
      clearTimeout(record._dismissTimer);
      record._dismissTimer = null;
    }
    record._pausedRemaining = null;
    record._pausedAt = null;
  }

  _pauseTimer(record) {
    if (!record.el) return;
    if (!record._dismissTimer) return; // sticky or not started

    const now = Date.now();
    const elapsed = now - (record._pausedAt || now);
    const remaining = Math.max(0, (record._pausedRemaining ?? 0) - elapsed);

    this._clearTimer(record);
    record._pausedRemaining = remaining;
  }

  _resumeTimer(record) {
    if (!record.el) return;
    const remaining = Number(record._pausedRemaining) || 0;
    if (remaining <= 0) return;

    record._pausedAt = Date.now();
    record._dismissTimer = setTimeout(() => {
      this.dismiss(record.id);
    }, remaining);
  }

  _moveToPlacement(record, newPlacement) {
    const oldPlacement = record.placement;
    record.placement = newPlacement;

    // If queued: remove from old queue, push into new stack
    if (!record.el) {
      const oldStack = this._getStack(oldPlacement);
      oldStack.queue = oldStack.queue.filter((r) => r.id !== record.id);

      const newStack = this._getStack(newPlacement);
      if (newStack.visible.length < this.defaults.maxVisible)
        this._mount(record);
      else newStack.queue.push(record);

      return;
    }

    // If visible: dismiss current and re-show as new placement keeping same id/record
    // We’ll unmount without deleting registry, then mount into new stack.
    const oldStack = this._getStack(oldPlacement);
    oldStack.visible = oldStack.visible.filter((r) => r.id !== record.id);

    // Remove current DOM
    const el = record.el;
    this._clearTimer(record);
    record.el = null;
    if (el && el.parentNode) el.parentNode.removeChild(el);

    // Mount into new placement
    const newStack = this._getStack(newPlacement);
    if (newStack.visible.length < this.defaults.maxVisible) this._mount(record);
    else newStack.queue.push(record);
  }

  _escape(str) {
    return String(str)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#039;");
  }
}
