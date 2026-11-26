/* ==========================================================
   Todo app
   Add, complete, delete, filter, clear completed,
   light/dark theme, drag-and-drop + keyboard reordering.
   ========================================================== */

const TODOS_KEY = "todo-app:todos";
const THEME_KEY = "todo-theme";

// The cross icon is inline so it can take the colour of the text (works in both themes)
const CROSS_ICON = `
  <svg viewBox="0 0 18 18" aria-hidden="true" focusable="false">
    <path fill="currentColor" fill-rule="evenodd"
      d="M16.97 0l.708.707L9.546 8.84l8.132 8.132-.707.707-8.132-8.132-8.132 8.132L0 16.97l8.132-8.132L0 .707.707 0 8.84 8.132 16.971 0z"/>
  </svg>`;

/* ---------- DOM ---------- */
const form = document.getElementById("new-todo-form");
const newTodoInput = document.getElementById("new-todo");
const list = document.getElementById("todo-list");
const countEl = document.getElementById("count");
const clearBtn = document.getElementById("clear-completed");
const filterButtons = document.querySelectorAll(".filter");
const themeToggle = document.getElementById("theme-toggle");
const themeIcon = document.getElementById("theme-icon");
const statusEl = document.getElementById("status");

/* ---------- State ---------- */
let todos = loadTodos();
let filter = "all";      // "all" | "active" | "completed"
let draggedId = null;

/* ---------- Storage ---------- */
function seedTodos() {
  return [
    { id: makeId(), text: "Complete online JavaScript course", completed: true },
    { id: makeId(), text: "Jog around the park 3x", completed: false },
    { id: makeId(), text: "10 minutes meditation", completed: false },
    { id: makeId(), text: "Read for 1 hour", completed: false },
    { id: makeId(), text: "Pick up groceries", completed: false },
    { id: makeId(), text: "Complete Todo App on Frontend Mentor", completed: false },
  ];
}

function isValidTodo(item) {
  return (
    item !== null &&
    typeof item === "object" &&
    typeof item.id === "string" &&
    typeof item.text === "string" &&
    typeof item.completed === "boolean"
  );
}

function loadTodos() {
  let raw = null;
  try {
    raw = localStorage.getItem(TODOS_KEY);
  } catch (error) {
    return seedTodos();            // storage blocked: start with the sample list
  }

  if (raw === null) return seedTodos();   // first visit

  try {
    const data = JSON.parse(raw);
    return Array.isArray(data) ? data.filter(isValidTodo) : [];
  } catch (error) {
    return [];
  }
}

function saveTodos() {
  try {
    localStorage.setItem(TODOS_KEY, JSON.stringify(todos));
  } catch (error) {
    /* storage full or blocked: the app still works, it just won't remember */
  }
}

function makeId() {
  if (window.crypto && typeof window.crypto.randomUUID === "function") {
    return window.crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

/* ---------- Helpers ---------- */
function visibleTodos() {
  if (filter === "active") return todos.filter((todo) => !todo.completed);
  if (filter === "completed") return todos.filter((todo) => todo.completed);
  return todos;
}

function announce(message) {
  statusEl.textContent = "";
  // a short delay makes screen readers announce repeated messages again
  setTimeout(() => {
    statusEl.textContent = message;
  }, 50);
}

function findItem(id) {
  return list.querySelector(`[data-id="${CSS.escape(id)}"]`);
}

/* ---------- Rendering ---------- */
function createItem(todo) {
  const li = document.createElement("li");
  li.className = "todo";
  li.dataset.id = todo.id;
  li.draggable = true;

  const label = document.createElement("label");
  label.className = "todo__label";

  const checkbox = document.createElement("input");
  checkbox.type = "checkbox";
  checkbox.className = "todo__input";
  checkbox.checked = todo.completed;

  const tick = document.createElement("span");
  tick.className = "todo__tick";
  tick.setAttribute("aria-hidden", "true");

  const text = document.createElement("span");
  text.className = "todo__text";
  text.textContent = todo.text;          // textContent, so typed HTML is never run

  label.append(checkbox, tick, text);

  const remove = document.createElement("button");
  remove.type = "button";
  remove.className = "todo__delete";
  remove.setAttribute("aria-label", `Delete todo: ${todo.text}`);
  remove.innerHTML = CROSS_ICON;

  li.append(label, remove);
  return li;
}

function emptyMessage() {
  const li = document.createElement("li");
  li.className = "empty";
  li.textContent =
    filter === "active"
      ? "No active todos."
      : filter === "completed"
        ? "No completed todos yet."
        : "Your list is empty. Add a todo above.";
  return li;
}

function render(focusId) {
  const items = visibleTodos();

  list.replaceChildren(...(items.length ? items.map(createItem) : [emptyMessage()]));

  const remaining = todos.filter((todo) => !todo.completed).length;
  countEl.textContent = `${remaining} ${remaining === 1 ? "item" : "items"} left`;

  filterButtons.forEach((button) => {
    const isActive = button.dataset.filter === filter;
    button.classList.toggle("is-active", isActive);
    button.setAttribute("aria-pressed", String(isActive));
  });

  // Put keyboard focus back where the user was
  if (focusId) {
    const input = findItem(focusId)?.querySelector(".todo__input");
    if (input) input.focus();
  }
}

/* ---------- Actions ---------- */
function addTodo(text) {
  todos.push({ id: makeId(), text, completed: false });
  saveTodos();
  render();
  announce(`Added: ${text}`);
}

function toggleTodo(id, completed) {
  const todo = todos.find((item) => item.id === id);
  if (!todo) return;

  todo.completed = completed;
  saveTodos();

  // In the "active" / "completed" views the item disappears: move focus to a neighbour
  const visibleBefore = visibleTodos();
  const stillVisible = filter === "all" || (filter === "active") === !completed;
  render(stillVisible ? id : null);

  if (!stillVisible) {
    const next = visibleBefore.find((item) => item.id !== id);
    if (next) findItem(next.id)?.querySelector(".todo__input")?.focus();
    else newTodoInput.focus();
  }
  announce(`${todo.text} marked as ${completed ? "completed" : "active"}`);
}

function deleteTodo(id) {
  const visible = visibleTodos();
  const index = visible.findIndex((item) => item.id === id);
  const removed = todos.find((item) => item.id === id);
  const neighbour = visible[index + 1] ?? visible[index - 1];

  todos = todos.filter((item) => item.id !== id);
  saveTodos();
  render(neighbour ? neighbour.id : null);
  if (!neighbour) newTodoInput.focus();
  if (removed) announce(`Deleted: ${removed.text}`);
}

function clearCompleted() {
  const count = todos.filter((todo) => todo.completed).length;
  if (count === 0) return;

  todos = todos.filter((todo) => !todo.completed);
  saveTodos();
  render();
  announce(`Cleared ${count} completed ${count === 1 ? "todo" : "todos"}`);
}

function setFilter(next) {
  filter = next;
  render();
}

// Moves one todo next to another one (inside the full list, even when filtered)
function reorder(dragId, targetId, placeAfter) {
  const from = todos.findIndex((item) => item.id === dragId);
  if (from === -1 || dragId === targetId) return false;

  const [moved] = todos.splice(from, 1);
  const target = todos.findIndex((item) => item.id === targetId);
  if (target === -1) {
    todos.splice(from, 0, moved);     // target vanished: put it back
    return false;
  }

  todos.splice(placeAfter ? target + 1 : target, 0, moved);
  saveTodos();
  return true;
}

/* ---------- Theme ---------- */
function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  themeIcon.src = theme === "dark" ? "./images/icon-sun.svg" : "./images/icon-moon.svg";
  themeToggle.setAttribute(
    "aria-label",
    theme === "dark" ? "Switch to light theme" : "Switch to dark theme"
  );
}

themeToggle.addEventListener("click", () => {
  const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  applyTheme(next);
  try {
    localStorage.setItem(THEME_KEY, next);
  } catch (error) {
    /* ignore: the theme just won't be remembered */
  }
});

/* ---------- Events ---------- */
form.addEventListener("submit", (event) => {
  event.preventDefault();
  const text = newTodoInput.value.trim();
  if (text === "") return;

  addTodo(text);
  newTodoInput.value = "";
});

// Event delegation: one listener on the list handles every item
list.addEventListener("change", (event) => {
  const input = event.target.closest(".todo__input");
  if (!input) return;
  toggleTodo(input.closest(".todo").dataset.id, input.checked);
});

list.addEventListener("click", (event) => {
  const button = event.target.closest(".todo__delete");
  if (!button) return;
  deleteTodo(button.closest(".todo").dataset.id);
});

clearBtn.addEventListener("click", clearCompleted);

filterButtons.forEach((button) => {
  button.addEventListener("click", () => setFilter(button.dataset.filter));
});

/* ---------- Keyboard reordering: Alt + Arrow Up / Down ---------- */
list.addEventListener("keydown", (event) => {
  if (!event.altKey || (event.key !== "ArrowUp" && event.key !== "ArrowDown")) return;

  const input = event.target.closest(".todo__input");
  if (!input) return;
  event.preventDefault();

  const id = input.closest(".todo").dataset.id;
  const visible = visibleTodos();
  const index = visible.findIndex((item) => item.id === id);
  const goingDown = event.key === "ArrowDown";
  const neighbour = visible[goingDown ? index + 1 : index - 1];

  if (!neighbour) return;       // already at the top or bottom

  reorder(id, neighbour.id, goingDown);
  render(id);

  const position = visibleTodos().findIndex((item) => item.id === id) + 1;
  announce(`Moved to position ${position} of ${visible.length}`);
});

/* ---------- Drag and drop (mouse) ---------- */
function clearDropMarks() {
  list.querySelectorAll(".drop-before, .drop-after").forEach((item) => {
    item.classList.remove("drop-before", "drop-after");
  });
}

list.addEventListener("dragstart", (event) => {
  const item = event.target.closest(".todo");
  if (!item) return;

  draggedId = item.dataset.id;
  item.classList.add("is-dragging");
  event.dataTransfer.effectAllowed = "move";
  event.dataTransfer.setData("text/plain", draggedId);   // Firefox needs this
});

list.addEventListener("dragover", (event) => {
  if (draggedId === null) return;
  const item = event.target.closest(".todo");
  if (!item || item.dataset.id === draggedId) return;

  event.preventDefault();                    // allows dropping here
  event.dataTransfer.dropEffect = "move";

  // Drop before or after depending on which half of the item the pointer is in
  const box = item.getBoundingClientRect();
  const after = event.clientY > box.top + box.height / 2;

  clearDropMarks();
  item.classList.add(after ? "drop-after" : "drop-before");
});

list.addEventListener("drop", (event) => {
  if (draggedId === null) return;
  const item = event.target.closest(".todo");
  if (!item) return;

  event.preventDefault();
  const box = item.getBoundingClientRect();
  const after = event.clientY > box.top + box.height / 2;

  const moved = reorder(draggedId, item.dataset.id, after);
  const id = draggedId;
  draggedId = null;
  clearDropMarks();
  render();
  if (moved) announce("Todo moved");
  findItem(id)?.classList.remove("is-dragging");
});

list.addEventListener("dragend", () => {
  draggedId = null;
  clearDropMarks();
  list.querySelectorAll(".is-dragging").forEach((item) => item.classList.remove("is-dragging"));
});

/* ---------- Start ---------- */
applyTheme(document.documentElement.dataset.theme === "dark" ? "dark" : "light");
render();