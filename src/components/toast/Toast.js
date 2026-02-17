import ToastManager from "./ToastManager.js";

const manager = new ToastManager({
  placement: "top-right",
  maxVisible: 3,
  duration: 4000,
});

const toast = {
  show(message, options = {}) {
    // allow object form: toast.show({ message, ... })
    if (typeof message === "object" && message !== null) {
      return manager.show(message);
    }
    return manager.show(message, options);
  },

  success(message, options = {}) {
    return manager.show(message, { ...options, variant: "success" });
  },

  info(message, options = {}) {
    return manager.show(message, { ...options, variant: "info" });
  },

  warning(message, options = {}) {
    return manager.show(message, { ...options, variant: "warning" });
  },

  error(message, options = {}) {
    return manager.show(message, {
      ...options,
      variant: "error",
      announce: "assertive",
    });
  },

  update(id, partialOptions) {
    manager.update(id, partialOptions);
  },

  dismiss(id) {
    manager.dismiss(id);
  },

  clear(placement) {
    manager.clear(placement);
  },

  // Expose manager for advanced usage if desired
  _manager: manager,
};

export default toast;
