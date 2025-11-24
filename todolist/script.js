const STORAGE_KEY = "simple-todos";

const state = {
  items: loadTodos(),
};

const dom = buildApp();
render();

dom.form.addEventListener("submit", (event) => {
  event.preventDefault();
  const trimmed = dom.input.value.trim();
  if (!trimmed) return;

  state.items.push({
    id: crypto.randomUUID(),
    text: trimmed,
    done: false,
  });

  dom.input.value = "";
  saveAndRender();
});

dom.list.addEventListener("click", (event) => {
  if (event.target.matches("input[type='checkbox']")) {
    const li = event.target.closest("li");
    const id = li?.dataset.id;
    toggleTodo(id);
  }

  if (event.target.matches("button.remove")) {
    const li = event.target.closest("li");
    const id = li?.dataset.id;
    removeTodo(id);
  }
});

function buildApp() {
  const root = document.querySelector("#app");

  const app = createEl("main", { className: "app" });
  const header = createEl("section", { className: "header" });
  const title = createEl("h1", { textContent: "Todo List" });
  const form = createEl("form", { id: "todo-form" });
  const input = createEl("input", {
    id: "todo-input",
    type: "text",
    placeholder: "Add a new task...",
    autocomplete: "off",
    required: true,
  });
  const addBtn = createEl("button", { type: "submit", textContent: "Add" });

  form.append(input, addBtn);
  header.append(title, form);

  const listSection = createEl("section", { className: "list" });
  const list = createEl("ul", { id: "todo-list" });
  const emptyState = createEl("p", {
    className: "empty-state",
    id: "empty-state",
    textContent: "Nothing to do yet.",
  });

  listSection.append(list, emptyState);
  app.append(header, listSection);
  root.append(app);

  return { root, app, form, input, list, emptyState };
}

function render() {
  dom.list.innerHTML = "";
  const fragment = document.createDocumentFragment();

  state.items.forEach((item) => {
    const li = createEl("li", { className: "todo-item", dataset: { id: item.id } });
    const label = createEl("label");
    const checkbox = createEl("input", { type: "checkbox", checked: item.done });
    const span = createEl("span", { className: "todo-text", textContent: item.text });
    const remove = createEl("button", {
      className: "remove",
      type: "button",
      ariaLabel: "Delete task",
      textContent: "×",
    });

    if (item.done) li.classList.add("completed");

    label.append(checkbox, span);
    li.append(label, remove);
    fragment.append(li);
  });

  dom.list.append(fragment);
  dom.emptyState.hidden = state.items.length > 0;
}

function toggleTodo(id) {
  const todo = state.items.find((item) => item.id === id);
  if (!todo) return;
  todo.done = !todo.done;
  saveAndRender();
}

function removeTodo(id) {
  state.items = state.items.filter((item) => item.id !== id);
  saveAndRender();
}

function saveAndRender() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state.items));
  render();
}

function loadTodos() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) ?? [];
  } catch {
    return [];
  }
}

function createEl(tag, options = {}) {
  const element = document.createElement(tag);
  const { className, textContent, dataset, ariaLabel, ...rest } = options;

  if (className) element.className = className;
  if (textContent !== undefined) element.textContent = textContent;
  if (ariaLabel) element.setAttribute("aria-label", ariaLabel);

  if (dataset) {
    Object.entries(dataset).forEach(([key, value]) => {
      element.dataset[key] = value;
    });
  }

  Object.entries(rest).forEach(([key, value]) => {
    if (value === undefined || value === null) return;
    if (key in element) {
      element[key] = value;
    } else {
      element.setAttribute(key, value);
    }
  });

  return element;
}


