// class EventManager {
//   constructor() {
//     this.events = [];
//   }

//   add(target, event, handler, options = false) {
//     target.addEventListener(event, handler, options);
//     this.events.push({ target, event, handler, options });
//   }

//   removeAll() {
//     this.events.forEach(({ target, event, handler, options }) => {
//       target.removeEventListener(event, handler, options);
//     });

//     this.events = [];
//   }
// }

// export default EventManager;

class EventManager {
  constructor() {
    this.events = [];
  }

  add(target, event, handler, options = false) {
    target.addEventListener(event, handler, options);
    this.events.push({ target, event, handler, options });
  }

  remove(target, event, handler, options = false) {
    target.removeEventListener(event, handler, options);

    this.events = this.events.filter(
      (e) =>
        !(
          e.target === target &&
          e.event === event &&
          e.handler === handler &&
          e.options === options
        ),
    );
  }

  removeAll() {
    this.events.forEach(({ target, event, handler, options }) => {
      target.removeEventListener(event, handler, options);
    });

    this.events = [];
  }
}

export default EventManager;
