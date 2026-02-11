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
