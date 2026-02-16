# PureUI

A framework-agnostic, accessible, reusable UI components library using pure JavaScript, HTML, and CSS.

---

## 📚 Table of Contents

- Overview

- Design Philosophy

- Installation

- Usage Examples

- Architecture Overview

- Accessibility Approach

- Tradeoffs

- Future Improvements

---

# Modal Component

## Overview

The Modal component provides an accessible, framework-agnostic dialog implementation built with vanilla JavaScript. It is designed to temporarily interrupt the user's workflow while maintaining proper keyboard navigation, focus management, and clean lifecycle handling.

The component enhances existing HTML markup rather than generating it, allowing full control over structure and styling.

## Design Goals

The Modal component is built with the following principles:

- Accessibility by default (keyboard and screen reader friendly)
- Explicit state management
- Predictable lifecycle
- No external dependencies
- Safe mounting and teardown
- Support for multiple modals on the same page

## HTML Structure

The Modal component expects the following markup structure:

```html
<div class="modal" id="exampleModal" aria-hidden="true">
  <div class="modal__overlay"></div>

  <div
    class="modal__dialog"
    role="dialog"
    aria-modal="true"
    aria-labelledby="modalTitle"
  >
    <button class="modal__close" aria-label="Close modal">×</button>

    <div class="modal__content">
      <h2 id="modalTitle">Modal Title</h2>
      <p>Modal content goes here.</p>
    </div>
  </div>
</div>
```

### Required Elements

- `.modal` – Root container
- `.modal__dialog` – Dialog element (required)
- `.modal__overlay` – Overlay background (optional)
- `.modal__close` – Close button (optional but recommended)

The JavaScript layer assumes this structure and enhances behavior accordingly.

## Installation & Usage

### Basic Usage

```javascript
import Modal from "./components/modal/Modal.js";

const modal = new Modal(document.querySelector("#exampleModal"));

document
  .querySelector("#openModalBtn")
  .addEventListener("click", () => modal.open());
```

### Configuration Options

The Modal component accepts an options object as its second argument.

```javascript
new Modal(element, {
  closeOnEsc: true,
  closeOnOverlayClick: true,
  trapFocus: true,
});
```

### Available Options

| Option                | Type    | Default | Description                                      |
| --------------------- | ------- | ------- | ------------------------------------------------ |
| `closeOnEsc`          | boolean | `true`  | Allows closing the modal with the Escape key     |
| `closeOnOverlayClick` | boolean | `true`  | Allows clicking the overlay to close the modal   |
| `trapFocus`           | boolean | `true`  | Traps keyboard focus inside the modal while open |

## Component Lifecycle

### Initialization

- Validates the root element
- Caches required DOM nodes
- Binds persistent event listeners
- Does not alter visibility

### Open

- Stores the previously focused element
- Makes the modal visible
- Locks background scrolling
- Moves focus into the modal
- Activates focus trapping
- Updates ARIA attributes

### Close

- Hides the modal
- Restores body scrolling
- Restores focus to the previously active element
- Resets internal state

### Destroy

- Closes the modal if open
- Removes all event listeners
- Leaves the DOM untouched

## Accessibility Features

The Modal component includes the following accessibility considerations:

- Focus is moved into the modal when opened
- Keyboard focus is trapped within the dialog while open
- Focus is restored to the previously focused element when closed
- Escape key support for closing
- Proper ARIA roles and attributes (`role="dialog"`, `aria-modal`)
- Overlay interaction does not interfere with keyboard navigation

These behaviors ensure compliance with common accessibility expectations for modal dialogs.

### Focus Trapping Behavior

When focus trapping is enabled:

- All focusable elements inside the modal are identified
- Keyboard navigation using Tab and Shift + Tab is intercepted
- Focus loops between the first and last focusable elements
- Focus cannot escape the modal until it is closed

This prevents keyboard users from interacting with background content while the modal is active.

## Multiple Modals

The component supports multiple modal instances on the same page.

- Body scroll locking is applied only when at least one modal is open
- Closing one modal does not affect others
- Each modal instance manages its own state independently

## Known Limitations

- Dynamically injected focusable elements after opening are not automatically included in the focus trap
- Nested modals are not managed as a stack (can be added if needed)
- Animation timing is controlled via CSS, not JavaScript

These tradeoffs are intentional to keep the component simple and predictable.

## Future Improvements

Potential enhancements include:

- Configurable animation hooks
- Modal stacking and z-index management
- Dynamic focusable element recalculation
- Optional scroll locking utilities shared across components

## Summary

The Modal component prioritizes clarity, accessibility, and predictable behavior. It is designed to be easy to reason about, easy to extend, and safe to use in production environments without relying on external libraries.

---

## Dropdown Component

### Overview

The Dropdown component provides an accessible, framework-agnostic menu button pattern built with vanilla JavaScript. It enhances existing markup to deliver consistent open/close behavior, keyboard navigation, and roving tabindex focus management.

This component is intended for action menus (e.g., “Actions”, “More”, “Options”) where each menu item triggers an action.

---

### Design Goals

- Accessibility-first (keyboard and screen reader friendly)
- Explicit state management (`isOpen`, `activeIndex`)
- Roving tabindex for predictable focus behavior
- Minimal, dependency-free implementation
- Clean teardown (events removed, DOM left intact)
- Multiple dropdown instances can coexist safely

---

### HTML Structure

The Dropdown component expects the following markup structure:

```html
<div class="dropdown" id="exampleDropdown">
  <button
    class="dropdown__toggle"
    aria-haspopup="true"
    aria-expanded="false"
    aria-controls="dropdownMenu"
  >
    Actions
  </button>

  <ul class="dropdown__menu" id="dropdownMenu" role="menu">
    <li role="none">
      <button class="dropdown__item" role="menuitem">Edit</button>
    </li>
    <li role="none">
      <button class="dropdown__item" role="menuitem">Duplicate</button>
    </li>
    <li role="none">
      <button class="dropdown__item" role="menuitem">Delete</button>
    </li>
  </ul>
</div>
```

#### Required Elements

- `.dropdown` – Root container (passed to the constructor)
- `.dropdown__toggle` – Toggle button (required)
- `.dropdown__menu` – Menu container (required)
- `[role="menuitem"]` – Menu items (required)

If the toggle or menu is missing, the component throws:

- `Dropdown: Missing required markup`

---

### Usage

#### Basic Usage

```js
import Dropdown from "./components/dropdown/Dropdown.js";

const dropdown = new Dropdown(document.querySelector("#exampleDropdown"));
```

> Note: Initialization happens automatically in the constructor (`this.init()`), so you do not need to call `init()` manually.

---

### Public API

The Dropdown component exposes the following public methods:

#### `open(startIndex = 0)`

Opens the dropdown menu.

- `startIndex` (number, optional):  
  The index of the menu item that should receive focus when opened.  
  Defaults to `0` (first item).

```js
dropdown.open(); // Opens and focuses first item
dropdown.open(2); // Opens and focuses third item
```

---

#### `close(returnFocus = true)`

Closes the dropdown menu.

- `returnFocus` (boolean, optional):
  If `true` (default), focus returns to the toggle button.
  If `false`, focus is not forced.

```js
dropdown.close(); // Closes and returns focus to toggle
dropdown.close(false); // Closes without returning focus
```

---

#### `toggleMenu()`

Toggles the dropdown open/closed state.

```js
dropdown.toggleMenu();
```

---

#### `destroy()`

Removes all event listeners and closes the dropdown if open.
The DOM markup remains unchanged.

```js
dropdown.destroy();
```

After calling `destroy()`, the instance should not be reused.

---

### Component Lifecycle

#### Initialization

- Caches toggle, menu, and menu items
- Sets initial roving tabindex (`tabindex="-1"` on all items)
- Binds event listeners (click + keyboard)
- Marks the instance as initialized (`isInitialized = true`)

#### Open

- Sets `isOpen = true`
- Sets `activeIndex` to a start index (default is the first item)
- Adds `.is-open` to the root container
- Sets `aria-expanded="true"` on the toggle
- Applies roving tabindex and focuses the active item
- Adds an outside-click listener on `document`

#### Close

- Sets `isOpen = false`
- Resets `activeIndex = -1`
- Removes `.is-open` from the root container
- Sets `aria-expanded="false"` on the toggle
- Resets all menu items to `tabindex="-1"`
- Removes the outside-click listener from `document`
- Optionally returns focus to the toggle (default: true)

#### Destroy

- Closes the dropdown if open (without forcing focus)
- Removes all component event listeners via `EventManager.removeAll()`
- Leaves DOM markup intact

---

### Accessibility Features

The Dropdown component includes the following accessibility considerations:

- Menu button pattern attributes (`aria-haspopup`, `aria-expanded`, `role="menu"`, `role="menuitem"`)
- Keyboard opening from the toggle button
- Arrow-key navigation within the menu
- Roving tabindex so only one menu item is tabbable at a time
- Escape closes the menu and returns focus to the toggle
- Tab closes the menu and allows normal focus progression

---

### Keyboard Behavior

#### When focus is on the toggle button

| Key       | Behavior                    |
| --------- | --------------------------- |
| Enter     | Open menu, focus first item |
| Space     | Open menu, focus first item |
| ArrowDown | Open menu, focus first item |
| ArrowUp   | Open menu, focus last item  |

#### When focus is inside the menu

| Key       | Behavior                           |
| --------- | ---------------------------------- |
| ArrowDown | Focus next item (wraps)            |
| ArrowUp   | Focus previous item (wraps)        |
| Home      | Focus first item                   |
| End       | Focus last item                    |
| Escape    | Close and return focus to toggle   |
| Tab       | Close and continue normal tab flow |

> Item activation: clicking an item closes the dropdown. (If you later add Enter/Space activation on items, document it here as well.)

---

### Roving Tabindex

Roving tabindex ensures only one menu item is focusable at a time:

- Active item: `tabindex="0"`
- All other items: `tabindex="-1"`

Arrow keys update `activeIndex`, then focus moves to the active item.

This keeps keyboard navigation consistent and prevents focus from escaping unpredictably across menu items.

---

### Outside Click Closing

When open, the Dropdown listens for clicks on `document`. If the click target is outside the dropdown root element, the menu closes.

This listener is attached only while the menu is open and is removed on close/destroy.

---

### Known Limitations

- Nested submenus are not supported
- Typeahead navigation (jump to items by typing) is not included
- Advanced positioning/collision handling is not included

These constraints are intentional to keep the component lightweight and predictable.

---

### Future Improvements

Potential enhancements include:

- Enter/Space activation for focused items (keyboard “select” behavior)
- Disabled items (`aria-disabled="true"`)
- Optional `closeOnItemClick` configuration
- Typeahead navigation
- Submenu support with stacked focus management
