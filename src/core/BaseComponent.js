import EventManager from "./EventManager.js";

// class BaseComponent {
//   constructor(element, options = {}) {
//     if (!element) {
//       throw new Error(`${this.constructor.name}: root element is required`);
//     }

//     this.element = element;
//     this.options = { ...this.defaultOptions, ...options };
//     this.eventManager = new EventManager();
//     this.isInitialized = false;

//     this.init();
//   }

//   get defaultOptions() {
//     return {};
//   }

//   init() {
//     if (this.isInitialized) return;

//     this.bindEvents();
//     this.isInitialized = true;
//   }

//   bindEvents() {
//     // implemented by child classes
//   }

//   unbindEvents() {
//     this.eventManager.removeAll();
//   }

//   destroy() {
//     this.unbindEvents();
//     this.isInitialized = false;
//   }
// }

class BaseComponent {
  constructor(element, options = {}) {
    if (!element) {
      throw new Error(`${this.constructor.name}: root element is required`);
    }

    this.element = element;
    this.options = { ...this.defaultOptions, ...options };
    this.eventManager = new EventManager();
    this.isInitialized = false;
  }

  get defaultOptions() {
    return {};
  }

  init() {
    if (this.isInitialized) return;
    this.bindEvents();
    this.isInitialized = true;
  }

  bindEvents() {}

  unbindEvents() {
    this.eventManager.removeAll();
  }

  destroy() {
    this.unbindEvents();
    this.isInitialized = false;
  }
}

export default BaseComponent;
