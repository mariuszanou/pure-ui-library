class EventManager {
  constructor() {
    this.events = [];
  }

  add(target, event, handler, options = false) {
    target.addEventListener(event, handler, options);
    this.events.push({ target, event, handler, options });
  }

  removeAll() {
    this.events.forEach(({ target, event, handler, options }) => {
      target.removeEventListener(event, handler, options);
    });

    this.events = [];
  }
}

export default EventManager;
