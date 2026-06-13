const STORAGE_KEY = 'cypress-example.todos';
const starterTodos = [
  { id: 'seed-1', text: 'Read Cypress docs', completed: true },
  { id: 'seed-2', text: 'Write a happy path test', completed: false },
];

const form = document.querySelector('[data-cy="todo-form"]');
const input = document.querySelector('[data-cy="todo-input"]');
const error = document.querySelector('[data-cy="todo-error"]');
const list = document.querySelector('[data-cy="todo-list"]');
const emptyState = document.querySelector('[data-cy="empty-state"]');
const counter = document.querySelector('[data-cy="todo-counter"]');
const clearCompleted = document.querySelector('[data-cy="clear-completed"]');
const filterButtons = Array.from(document.querySelectorAll('[data-filter]'));

let todos = loadTodos();
let activeFilter = 'all';

function loadTodos() {
  const savedTodos = localStorage.getItem(STORAGE_KEY);

  if (!savedTodos) {
    return starterTodos.map((todo) => ({ ...todo }));
  }

  try {
    return JSON.parse(savedTodos);
  } catch {
    return starterTodos.map((todo) => ({ ...todo }));
  }
}

function saveTodos() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
}

function makeTodoId() {
  if (globalThis.crypto?.randomUUID) {
    return globalThis.crypto.randomUUID();
  }

  return `todo-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function visibleTodos() {
  if (activeFilter === 'active') {
    return todos.filter((todo) => !todo.completed);
  }

  if (activeFilter === 'completed') {
    return todos.filter((todo) => todo.completed);
  }

  return todos;
}

function renderTodo(todo) {
  const item = document.createElement('li');
  item.className = `todo-item${todo.completed ? ' is-complete' : ''}`;
  item.setAttribute('data-cy', 'todo-item');

  const checkbox = document.createElement('input');
  checkbox.type = 'checkbox';
  checkbox.checked = todo.completed;
  checkbox.setAttribute('aria-label', `Mark ${todo.text} complete`);
  checkbox.setAttribute('data-cy', 'todo-toggle');
  checkbox.addEventListener('change', () => {
    todos = todos.map((candidate) =>
      candidate.id === todo.id ? { ...candidate, completed: checkbox.checked } : candidate,
    );
    saveTodos();
    render();
  });

  const title = document.createElement('span');
  title.className = 'todo-title';
  title.setAttribute('data-cy', 'todo-title');
  title.textContent = todo.text;

  const remove = document.createElement('button');
  remove.type = 'button';
  remove.className = 'remove-button';
  remove.setAttribute('aria-label', `Remove ${todo.text}`);
  remove.setAttribute('data-cy', 'remove-todo');
  remove.textContent = 'x';
  remove.addEventListener('click', () => {
    todos = todos.filter((candidate) => candidate.id !== todo.id);
    saveTodos();
    render();
  });

  item.append(checkbox, title, remove);
  return item;
}

function render() {
  const nextVisibleTodos = visibleTodos();
  const activeCount = todos.filter((todo) => !todo.completed).length;
  const completedCount = todos.length - activeCount;

  list.replaceChildren(...nextVisibleTodos.map(renderTodo));
  emptyState.hidden = nextVisibleTodos.length > 0;
  counter.textContent = `${activeCount} ${activeCount === 1 ? 'item' : 'items'} left`;
  clearCompleted.disabled = completedCount === 0;

  filterButtons.forEach((button) => {
    const isActive = button.dataset.filter === activeFilter;
    button.setAttribute('aria-pressed', String(isActive));
  });
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  const text = input.value.trim();

  if (!text) {
    error.hidden = false;
    error.textContent = 'Enter a todo before adding it.';
    input.focus();
    return;
  }

  todos = [...todos, { id: makeTodoId(), text, completed: false }];
  saveTodos();
  input.value = '';
  error.hidden = true;
  error.textContent = '';
  render();
});

filterButtons.forEach((button) => {
  button.addEventListener('click', () => {
    activeFilter = button.dataset.filter;
    render();
  });
});

clearCompleted.addEventListener('click', () => {
  todos = todos.filter((todo) => !todo.completed);
  saveTodos();
  render();
});

render();
