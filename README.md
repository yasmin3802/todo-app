# Todo app

My solution to the Todo app challenge on [Frontend Mentor](https://www.frontendmentor.io/challenges).

## Screenshots

| Desktop (light) | Mobile (dark) |
| --- | --- |
| ![Desktop light view](./screenshots/desktop-light.png) | ![Mobile dark view](./screenshots/mobile-dark.png) |

## Overview

A todo app where users can:

- Add new todos
- Mark todos as complete
- Delete todos
- Filter by all, active or completed
- Clear all completed todos
- Switch between light and dark mode
- Reorder todos with drag and drop (mouse) or Alt + Arrow keys (keyboard)
- See hover states on all interactive elements
- Use the app on mobile and desktop

The todos and the chosen theme are saved in the browser with `localStorage`, so they are still there after a refresh.

## Built with

- Semantic HTML5
- CSS custom properties (one set of variables per theme)
- Flexbox and CSS Grid
- Mobile-first workflow
- Vanilla JavaScript
- Josefin Sans font from Google Fonts

## How I built it

**HTML:** the new-todo input is a `form` with a hidden `label`. Each todo is an `li` with a real checkbox inside a `label`, plus a delete `button`. The filters are buttons with `aria-pressed`, and a hidden `aria-live` region announces actions such as adding, deleting and moving.

**CSS:** all colors live in CSS variables. Dark mode only redefines those variables under `[data-theme="dark"]`, so no other rule changes. The list, count, filters and clear button are children of one Grid. On mobile the filters become their own card below the list, and on desktop they sit in the same row as the count and the clear button.

**JavaScript:**
1. The state is one array of `{ id, text, completed }` objects, plus the current filter.
2. A `render()` function rebuilds the list from that state, and it restores keyboard focus to where the user was.
3. One listener on the list handles all checkboxes and delete buttons (event delegation).
4. Todo text is added with `textContent`, so typed HTML is shown as plain text and never runs.
5. Drag and drop moves an item before or after another, depending on which half of the item the pointer is over. It works on the full list even when a filter is active.

## What I learned

- How to switch themes by changing CSS variables instead of rewriting styles.
- How to keep one source of truth (the `todos` array) and render the page from it.
- How event delegation lets one listener handle many items.
- How the HTML drag and drop events (`dragstart`, `dragover`, `drop`) work together.
- How to restore keyboard focus after the page re-renders.

## Known limitations and next steps

- The HTML drag and drop API does not work well on touch screens, so on phones the list can't be reordered by dragging. Keyboard reordering works, and a pointer-events version would fix touch.
- Test the screen reader announcements with a real screen reader such as NVDA. I added the live region but have not tested it yet.
- Try a Sass version, and add editing a todo by double-clicking it.

## Run it locally

Open `index.html` with the Live Server extension in VS Code. No build step is needed.

## Author

Yasmin Sherefa