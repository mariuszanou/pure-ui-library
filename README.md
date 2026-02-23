# PureUI

A framework-agnostic, accessibility-focused UI component library built with pure JavaScript, semantic HTML, and modern CSS.

PureUI demonstrates how to implement production-grade interactive components without frameworks while maintaining predictable architecture, explicit state management, and WAI-ARIA compliance.

---

# Overview

PureUI is a small, deliberate component system designed to showcase:

- Accessibility-first interaction patterns
- Explicit state management
- Clean lifecycle control
- Deterministic event handling
- Reusable, framework-independent components

The goal of this project is not abstraction for its own sake, but architectural clarity and correctness.

Every component enhances existing markup rather than generating it, preserving developer control over structure and styling.

---

## Why Vanilla JavaScript?

This project intentionally avoids frontend frameworks.

The purpose is not to reject frameworks, but to demonstrate mastery of the fundamentals that frameworks abstract away.

Modern UI frameworks provide powerful abstractions — but they also conceal:

- Event lifecycle mechanics
- Focus management complexity
- Accessibility implementation details
- State synchronization challenges

PureUI is built with vanilla JavaScript to make those mechanics explicit.

### What This Demonstrates

Building these components without a framework proves:

- Understanding of DOM APIs
- Manual state management discipline
- Correct implementation of WAI-ARIA patterns
- Deterministic event binding and cleanup
- Architectural layering without hidden side effects

Every interaction — from focus trapping to roving tabindex — is implemented intentionally and transparently.

### Framework Independence

PureUI components:

- Enhance existing markup
- Do not generate structural HTML
- Do not depend on virtual DOM systems
- Do not require build tools beyond ES modules

This makes the library adaptable to any environment, including:

- Server-rendered applications
- Static sites
- Framework-based applications
- Design systems requiring controlled DOM output

### Engineering Philosophy

Abstraction is valuable — but only after fundamentals are understood.

This project demonstrates:

- Control over interaction patterns
- Correct accessibility semantics
- Lifecycle safety
- Clear architectural boundaries

Frameworks are tools.

Understanding the underlying system is engineering.

---

# Component Matrix

| Component     | Pattern                  | Keyboard Support                   | Accessibility Features                                               | State Management        | Notes                                            |
| ------------- | ------------------------ | ---------------------------------- | -------------------------------------------------------------------- | ----------------------- | ------------------------------------------------ |
| **Modal**     | Dialog (WAI-ARIA)        | Tab trap, Shift+Tab loop, Escape   | `role="dialog"`, `aria-modal`, focus restoration                     | `isOpen`                | Focus trap + body scroll lock                    |
| **Dropdown**  | Menu Button              | Arrow keys, Home/End, Escape       | `role="menu"`, `aria-expanded`, roving tabindex                      | `isOpen`, `activeIndex` | Outside-click handling                           |
| **Tabs**      | Tablist                  | Arrow keys, Home/End, Enter/Space  | `role="tablist"`, `aria-selected`, `aria-controls`                   | `activeIndex`           | Manual & auto activation modes                   |
| **Tooltip**   | Describedby Pattern      | Escape dismiss                     | `role="tooltip"`, `aria-describedby`, viewport-aware positioning     | `isOpen`                | Flip fallback support                            |
| **Toast**     | Live Region Notification | Close button (keyboard accessible) | `aria-live`, `role="status"` / `alert`                               | Manager-driven          | Stack + queue + pause-on-hover                   |
| **Accordion** | Disclosure / Accordion   | Enter/Space, Arrow keys, Home/End  | `aria-expanded`, `aria-controls`, `aria-labelledby`, `role="region"` | Open index state        | Multi-open by default; optional single-open mode |

---

# Demos

Open `demo/index.html` using a local development server to explore all components.

Each demo includes:

- Mouse interaction
- Full keyboard support
- Real ARIA wiring
- Lifecycle-safe teardown

---

# Installation

This project uses ES modules.

```bash
git clone [<repository-url>](https://github.com/mariuszanou/pure-ui-library.git)
cd pureui
```

Serve the project using any local server:

- Prepros
- Live Server (VSCode)
- `npx serve`
- `python -m http.server`

Because components use `type="module"`, file:// protocol will not work.

---

# Design Philosophy

PureUI favors:

- Small, explicit components
- Clear separation of state and DOM
- Deterministic behavior
- Predictable teardown
- Minimal abstraction
- Readable implementation over clever shortcuts

It intentionally avoids:

- Framework-specific patterns
- Implicit state mutations
- Hidden global side effects
- Over-engineered abstractions

This project demonstrates architectural discipline rather than feature breadth.

---

# Architecture Overview

PureUI follows a consistent internal architecture across components.

---

## BaseComponent Pattern

All components extend a shared `BaseComponent`.

Responsibilities:

- Store the root element
- Merge `options` with `defaultOptions`
- Provide shared `EventManager`
- Track `isInitialized`
- Provide a consistent `destroy()` lifecycle hook

Child components are responsible for:

- Validating required markup
- Caching DOM references
- Managing internal state
- Binding events via `EventManager`
- Reflecting state via ARIA + classes

The base class remains intentionally minimal.

---

## Event Management Strategy

All event listeners are registered through `EventManager`.

Supported methods:

- `add(target, event, handler)`
- `remove(target, event, handler)`
- `removeAll()`

Benefits:

- No orphaned listeners
- Clean teardown
- Temporary listeners safely scoped
- Predictable lifecycle

Components never call `addEventListener` directly unless intentionally tracked.

---

## Explicit State Management

State lives in JavaScript — not in the DOM.

Examples:

- Modal → `isOpen`
- Dropdown → `isOpen`, `activeIndex`
- Tabs → `activeIndex`
- Accordion → open state per header
- Tooltip → `isOpen`
- Toast → internal manager registry

ARIA attributes and classes reflect state, but do not define it.

This prevents state drift and unpredictable UI behavior.

---

## Accessibility-First Approach

Each component implements established WAI-ARIA patterns.

Implemented patterns include:

- Dialog focus trapping
- Roving tabindex
- ARIA tablist navigation
- Describedby tooltip association
- Live region announcements
- Disclosure/accordion semantics
- Focus restoration

Keyboard behavior is implemented intentionally rather than relying on default browser heuristics.

---

## Roving Tabindex Pattern

Dropdown and Tabs implement roving tabindex:

- One interactive element uses `tabindex="0"`
- Others use `tabindex="-1"`
- Arrow keys manage focus

This ensures efficient, predictable keyboard navigation.

---

## Open-State Lifecycle Discipline

Components that open temporary UI:

- Attach global listeners only while open
- Remove them immediately on close
- Avoid global side effects

This prevents memory leaks and cross-component interference.

---

## Validation Strategy

Required structure → `throw new Error(...)`
Optional structure → `console.warn(...)`

Fail-fast validation prevents silent UI corruption.

---

# Accessibility Coverage Summary

PureUI demonstrates implementation of:

- Modal focus trapping
- Escape dismissal patterns
- Keyboard navigation loops
- ARIA role mapping
- Screen reader live regions
- Focus restoration
- Structured ARIA relationships

This is not cosmetic accessibility — it is behavior-level accessibility.

---

# Tradeoffs

Intentional constraints:

- No animation engines
- No virtual DOM
- No dynamic portal systems
- No stacking manager for nested modals
- No advanced collision engine beyond basic flipping

The goal is architectural clarity, not feature maximalism.

---

# Future Improvements

Potential enhancements:

- Modal stacking support
- Typeahead navigation for Dropdown
- Disabled Tabs and Accordion refinements
- URL hash synchronization for Tabs
- Shared scroll-lock utility
- Optional motion reduction support

---

# Component Documentation

Below are detailed implementation and usage sections for each component.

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

---

## Tabs Component

### Overview

The Tabs component provides an accessible, framework-agnostic tab interface built with vanilla JavaScript. It enhances existing markup to manage selection state, roving tabindex, and keyboard navigation using the WAI-ARIA tabs pattern.

---

### Design Goals

- Accessibility-first (keyboard and screen reader friendly)
- Explicit state management (`activeIndex`)
- Roving tabindex (only the active tab is tabbable)
- Predictable behavior with clean lifecycle and event cleanup
- Support for multiple Tabs instances on the same page

---

### HTML Structure

The Tabs component expects markup following the WAI-ARIA tabs pattern:

```html
<div class="tabs" id="profileTabs">
  <div class="tabs__list" role="tablist" aria-label="Profile sections">
    <button
      class="tabs__tab"
      role="tab"
      id="tab-account"
      aria-selected="true"
      aria-controls="panel-account"
    >
      Account
    </button>

    <button
      class="tabs__tab"
      role="tab"
      id="tab-security"
      aria-selected="false"
      aria-controls="panel-security"
      tabindex="-1"
    >
      Security
    </button>
  </div>

  <div
    class="tabs__panel"
    role="tabpanel"
    id="panel-account"
    aria-labelledby="tab-account"
  >
    Account content…
  </div>

  <div
    class="tabs__panel"
    role="tabpanel"
    id="panel-security"
    aria-labelledby="tab-security"
    hidden
  >
    Security content…
  </div>
</div>
```

#### Required Elements

- Root container: `.tabs`
- Tab list container: `[role="tablist"]`
- Tab buttons: `[role="tab"]`
- Tab panels: `[role="tabpanel"]`

#### Required ARIA Relationships

- Each tab must have `aria-controls="panel-id"`
- Each panel must have `aria-labelledby="tab-id"`
- The `aria-controls` value must match a panel `id`

---

### Usage

```js
import Tabs from "./components/tabs/Tabs.js";

const tabs = new Tabs(document.querySelector("#profileTabs"));
```

---

### Configuration Options

Tabs supports an activation mode:

```js
new Tabs(element, {
  activation: "manual", // "manual" | "auto"
});
```

| Option       | Type       | Default  | Description |
| ------------ | ---------- | -------- | ----------- | --------------------------------------------------------------------------------------------------------- |
| `activation` | `"manual"` | `"auto"` | `"manual"`  | In `manual`, arrow keys move focus and Enter/Space activates. In `auto`, arrow keys activate immediately. |

---

### Public API

#### `activate(index, { focus = true } = {})`

Activates a tab by index and updates ARIA attributes and panel visibility.

```js
tabs.activate(0); // activate first tab
tabs.activate(1, { focus: false }); // activate without moving focus
```

#### `destroy()`

Removes all event listeners and leaves DOM markup intact.

```js
tabs.destroy();
```

---

### Component Behavior

When a tab is activated, the component:

- Sets `aria-selected="true"` on the active tab and `"false"` on others
- Applies roving tabindex:
  - Active tab: `tabindex="0"`
  - Inactive tabs: `tabindex="-1"`

- Shows the corresponding panel and hides others using the `hidden` attribute

---

### Keyboard Behavior

Tabs follows standard keyboard expectations.

#### Focus on a tab (manual activation)

| Key                    | Behavior                                |
| ---------------------- | --------------------------------------- |
| ArrowRight / ArrowDown | Move focus to next tab (wraps)          |
| ArrowLeft / ArrowUp    | Move focus to previous tab (wraps)      |
| Home                   | Move focus to first tab                 |
| End                    | Move focus to last tab                  |
| Enter / Space          | Activate focused tab (manual mode only) |

#### Auto activation mode

When `activation: "auto"` is enabled, arrow keys both move focus and activate the newly focused tab immediately.

---

### Roving Tabindex

Roving tabindex ensures predictable keyboard navigation:

- Only one tab is reachable via `Tab` at a time (the active tab)
- Arrow keys move focus among tabs without requiring repeated tabbing

---

### Known Limitations

- Nested tabs are not included by default (tab interfaces within panels should be separate instances)
- Disabled tabs support is optional (if added, document your chosen disabled contract)

---

### Future Improvements

Potential enhancements include:

- Optional disabled tab support (`disabled` / `aria-disabled`)
- Stronger ARIA validation with helpful warnings for mismatched `aria-controls`/panel IDs
- Optional URL hash synchronization for deep-linking to a specific tab

---

## Tooltip Component

### Overview

The Tooltip component provides a lightweight, accessible tooltip implementation built with vanilla JavaScript. It enhances an existing trigger element and positions a corresponding tooltip element using simple viewport-aware placement logic.

The component supports hover, focus, keyboard dismissal, configurable delays, and clean lifecycle management.

---

### Design Goals

- Accessibility-first behavior
- Minimal DOM assumptions
- Clean event lifecycle via `EventManager`
- Deterministic positioning with simple flip fallback
- Multiple tooltip instances supported on the same page
- No external dependencies

---

### Markup Contract

The Tooltip component uses a simple ID-based contract between a trigger element and a tooltip element.

#### Example Markup

```html
<button class="btn" data-tooltip="tip-save">Save</button>

<div id="tip-save" class="tooltip" role="tooltip" aria-hidden="true">
  Save changes to the document.
</div>
```

---

### Trigger Requirements

The trigger element must include one of the following:

- `data-tooltip="tooltip-id"`
  OR
- `aria-describedby="tooltip-id"`

The value must match the `id` of a corresponding tooltip element in the DOM.

---

### Tooltip Element Requirements

The tooltip element must:

- Have a unique `id`
- Include `role="tooltip"`
- Start with `aria-hidden="true"`

The component will automatically toggle:

- `aria-hidden`
- `.is-open` CSS class
- Inline `top` and `left` positioning

---

### Accessibility Notes

Tooltips follow established accessibility guidelines:

- The tooltip is associated with its trigger using `aria-describedby`
- It appears on:
  - `mouseenter`
  - `focusin`

- It disappears on:
  - `mouseleave`
  - `focusout`
  - `Escape` key

- The tooltip itself is not focusable
- `pointer-events: none` ensures it does not interfere with pointer interaction

Tooltips should be used for **supplementary information only**, not critical instructions or required content.

If important content must be interacted with, a Popover or Dialog pattern should be used instead.

---

### Usage

```js
import Tooltip from "./components/tooltip/Tooltip.js";

const tooltip = new Tooltip(triggerElement, {
  placement: "top",
  offset: 8,
  showDelay: 150,
  hideDelay: 0,
});
```

Initialization occurs automatically inside the constructor.

---

### Configuration Options

| Option      | Type                                     | Default | Description                                                   |
| ----------- | ---------------------------------------- | ------- | ------------------------------------------------------------- |
| `placement` | `"top" \| "bottom" \| "left" \| "right"` | `"top"` | Preferred tooltip placement                                   |
| `offset`    | `number`                                 | `8`     | Distance between trigger and tooltip                          |
| `showDelay` | `number`                                 | `150`   | Delay before showing (ms)                                     |
| `hideDelay` | `number`                                 | `0`     | Delay before hiding (ms)                                      |
| `flip`      | `boolean`                                | `true`  | Allows placement fallback if preferred placement does not fit |

---

### Public API

#### `show()`

Programmatically shows the tooltip.

```js
tooltip.show();
```

---

#### `hide()`

Programmatically hides the tooltip.

```js
tooltip.hide();
```

---

#### `toggle()`

Toggles the tooltip open or closed.

```js
tooltip.toggle();
```

---

#### `destroy()`

Removes all event listeners and hides the tooltip.

```js
tooltip.destroy();
```

The DOM markup remains intact.

---

### Positioning Behavior

Tooltip positioning:

- Uses `getBoundingClientRect()` to compute placement
- Applies inline `top` and `left` styles
- Attempts preferred placement first
- Falls back to the first placement that fits within the viewport

This avoids layout thrashing and keeps the implementation lightweight.

---

### CSS Requirements

Tooltip visibility is controlled using a class-based pattern:

```css
.tooltip {
  opacity: 0;
  visibility: hidden;
}

.tooltip.is-open {
  opacity: 1;
  visibility: visible;
}
```

This approach mirrors other components (e.g., Modal) for architectural consistency.

---

### Known Limitations

- Tooltips are non-interactive (pointer-events disabled)
- Advanced collision detection is not implemented
- Nested or dynamic tooltips are not automatically recalculated during animation

---

### Design Philosophy

The Tooltip component prioritizes:

- Predictable behavior
- Clear lifecycle ownership
- Accessible defaults
- Small surface area over feature overload

It is intended as a foundational building block rather than a full popover system.

---

## Toast Component

### Overview

The Toast component provides a lightweight, stack-based notification system for non-blocking status messages.

It is designed to:

- Announce status updates without interrupting workflow
- Support stacking and queueing
- Auto-dismiss with pause-on-hover behavior
- Provide accessible live-region announcements
- Maintain predictable lifecycle control

The system is powered by a `ToastManager` and exposed via a singleton `toast` API.

---

## Architecture

Unlike other components (Modal, Dropdown, Tabs, Tooltip), Toast is **manager-driven** rather than element-driven.

- A single `ToastManager` instance manages stacks and queues.
- Toast containers are created dynamically.
- Toast elements are mounted and unmounted programmatically.
- All listeners are tracked through `EventManager`.

This introduces a **global UI pattern** while preserving controlled teardown and predictable state.

---

## Usage

```js
import toast from "./components/toast/toast.js";

toast.show("Saved");
toast.success("Profile updated");
toast.error("Upload failed");
```

---

## Basic Examples

### Default Toast

```js
toast.show("Saved successfully.");
```

---

### With Title and Variant

```js
toast.success("Saved", {
  title: "Success",
  duration: 5000,
});
```

---

### Sticky Toast (Manual Dismiss Only)

```js
const id = toast.show("Uploading…", {
  title: "Upload",
  duration: 0,
});
```

---

### Update an Existing Toast

```js
const id = toast.show("Uploading…", { duration: 0 });

setTimeout(() => {
  toast.update(id, {
    message: "Upload complete",
    variant: "success",
    duration: 2500,
  });
}, 1500);
```

---

### Dismiss Programmatically

```js
toast.dismiss(id);
```

---

### Clear All Toasts

```js
toast.clear();
```

Optionally clear a specific placement:

```js
toast.clear("top-right");
```

---

## Configuration Options

| Option        | Type                                                           | Default          | Description                       |
| ------------- | -------------------------------------------------------------- | ---------------- | --------------------------------- |
| `title`       | `string`                                                       | `""`             | Optional bold title               |
| `message`     | `string`                                                       | `""`             | Main toast content                |
| `variant`     | `"default" \| "success" \| "info" \| "warning" \| "error"`     | `"default"`      | Styling variant                   |
| `duration`    | `number`                                                       | `4000`           | Auto-dismiss in ms (`0` = sticky) |
| `dismissible` | `boolean`                                                      | `true`           | Whether to show close button      |
| `placement`   | `"top-right" \| "top-left" \| "bottom-right" \| "bottom-left"` | `"top-right"`    | Stack location                    |
| `maxVisible`  | `number`                                                       | `3`              | Maximum visible toasts per stack  |
| `announce`    | `"polite" \| "assertive"`                                      | Based on variant | Screen reader urgency             |

---

## Accessibility Notes

Toasts use ARIA live regions to announce updates:

- Container uses `aria-live`
- Default politeness: `"polite"`
- Errors may use `"assertive"` and `role="alert"`
- Other variants use `role="status"`

Toasts:

- Do not steal focus
- Do not block interaction
- Include a keyboard-accessible close button
- Pause auto-dismiss while hovered

Toasts should be used for **temporary, non-critical status updates**.
Critical interaction flows should use Modal or Dialog patterns instead.

---

## Behavior Details

### Stacking

- Toasts stack vertically.
- Maximum visible count defaults to `3`.
- Additional toasts are queued.
- When one dismisses, the next in queue appears.

---

### Auto-dismiss

- Default duration: `4000ms`
- Hover pauses timer
- Mouse leave resumes timer
- `duration: 0` disables auto-dismiss

---

### Animation Hooks

Toasts use class-based transitions:

- `.is-open` when entering
- `.is-leaving` when exiting

Example CSS:

```css
.toast {
  opacity: 0;
  transform: translateY(-6px);
  transition:
    opacity 160ms ease,
    transform 160ms ease;
}

.toast.is-open {
  opacity: 1;
  transform: translateY(0);
}
```

This matches the visibility strategy used across other components.

---

## Design Philosophy

The Toast system prioritizes:

- Small API surface
- Clear stack management
- Deterministic lifecycle
- Accessible announcements
- Minimal DOM assumptions

It intentionally avoids:

- Swipe gestures
- Progress bars
- Complex positioning engines
- Cross-container synchronization

The goal is a clean, foundational notification system suitable for real applications without unnecessary complexity.

---

## Accordion Component

### Overview

The Accordion component implements the WAI-ARIA disclosure/accordion pattern using vanilla JavaScript. It supports mouse and keyboard interaction and provides correct ARIA relationships between headers and panels.

Multi-open behavior is enabled by default.

---

### Markup Contract

```html
<div class="accordion" id="faq">
  <div class="accordion__item">
    <button
      class="accordion__header"
      id="acc-h-1"
      aria-expanded="false"
      aria-controls="acc-p-1"
    >
      Section 1
    </button>

    <div
      class="accordion__panel"
      id="acc-p-1"
      role="region"
      aria-labelledby="acc-h-1"
      hidden
    >
      Content…
    </div>
  </div>
</div>
```

#### Required Elements

- `.accordion` root element
- `.accordion__item` wrapper
- `.accordion__header` (must have `aria-controls`)
- `.accordion__panel` (must have `id` matching header’s `aria-controls`)

---

### Usage

```js
import Accordion from "./components/accordion/Accordion.js";

new Accordion(document.querySelector("#faq"), {
  multiple: true,
});
```

---

### Options

| Option             | Type      | Default | Description                                                                   |
| ------------------ | --------- | ------- | ----------------------------------------------------------------------------- |
| `multiple`         | `boolean` | `true`  | Allows multiple panels to remain open                                         |
| `allowCollapseAll` | `boolean` | `true`  | When `multiple: false`, controls whether the last open panel can be collapsed |

---

### Public API

#### `open(index)`

Opens a panel by index.

```js
accordion.open(0);
```

#### `close(index)`

Closes a panel by index.

```js
accordion.close(0);
```

#### `toggle(index)`

Toggles a panel by index.

```js
accordion.toggle(0);
```

#### `destroy()`

Removes event listeners and leaves DOM intact.

```js
accordion.destroy();
```

---

### Keyboard Behavior

| Key           | Behavior                      |
| ------------- | ----------------------------- |
| Enter / Space | Toggle the focused section    |
| ArrowDown     | Focus next header (wraps)     |
| ArrowUp       | Focus previous header (wraps) |
| Home          | Focus first header            |
| End           | Focus last header             |

---

### Accessibility Notes

- Uses `aria-expanded` on headers
- Uses `aria-controls` to map header → panel
- Uses `role="region"` on panels (recommended) and `aria-labelledby` for panel → header mapping
- Panels are shown/hidden using the `hidden` attribute

---

# Final Summary

PureUI is a focused demonstration of:

- Vanilla JavaScript component design
- Accessibility-aware interaction systems
- Clean architectural layering
- Lifecycle discipline
- Reusable UI logic without framework dependencies

This project emphasizes correctness, clarity, and maintainability.

It is intentionally small in surface area and strong in internal consistency.
