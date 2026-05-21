let todos = JSON.parse(localStorage.getItem('todos') || '[]');
let filter = 'all';
let nextId = todos.length ? Math.max(...todos.map(t => t.id)) + 1 : 1;

const input      = document.getElementById('new-todo');
const addBtn     = document.getElementById('add-btn');
const list       = document.getElementById('todo-list');
const countLabel = document.getElementById('count-label');
const clearBtn   = document.getElementById('clear-btn');
const toggleAll  = document.getElementById('toggle-all');
const filterBtns = document.querySelectorAll('.filter-btn');

function save() {
  localStorage.setItem('todos', JSON.stringify(todos));
}

function addTodo() {
  const text = input.value.trim();
  if (!text) { input.focus(); return; }
  todos.unshift({ id: nextId++, text, completed: false });
  input.value = '';
  input.focus();
  save();
  render();
}

function toggleTodo(id) {
  const todo = todos.find(t => t.id === id);
  if (todo) todo.completed = !todo.completed;
  save();
  render();
}

function deleteTodo(id) {
  todos = todos.filter(t => t.id !== id);
  save();
  render();
}

function clearCompleted() {
  todos = todos.filter(t => !t.completed);
  save();
  render();
}

function toggleAllTodos() {
  const allDone = todos.length > 0 && todos.every(t => t.completed);
  todos.forEach(t => { t.completed = !allDone; });
  save();
  render();
}

function setFilter(f) {
  filter = f;
  filterBtns.forEach(btn => btn.classList.toggle('active', btn.dataset.filter === f));
  render();
}

function escapeHtml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function startEdit(li, id) {
  const todo = todos.find(t => t.id === id);
  if (!todo) return;

  const span = li.querySelector('.todo-text');
  const editInput = document.createElement('input');
  editInput.className = 'edit-input';
  editInput.value = todo.text;
  li.classList.add('editing');
  span.replaceWith(editInput);
  editInput.focus();
  editInput.select();

  let committed = false;

  function commit() {
    if (committed) return;
    committed = true;
    const newText = editInput.value.trim();
    if (newText && newText !== todo.text) {
      todo.text = newText;
      save();
    } else if (!newText) {
      deleteTodo(id);
      return;
    }
    render();
  }

  editInput.addEventListener('keydown', e => {
    if (e.key === 'Enter')  { commit(); }
    if (e.key === 'Escape') { committed = true; render(); }
  });
  editInput.addEventListener('blur', commit);
}

function render() {
  const visible = todos.filter(t => {
    if (filter === 'active')    return !t.completed;
    if (filter === 'completed') return  t.completed;
    return true;
  });

  const activeCount    = todos.filter(t => !t.completed).length;
  const completedCount = todos.filter(t =>  t.completed).length;
  const allDone        = todos.length > 0 && todos.every(t => t.completed);

  countLabel.textContent = `${activeCount} 件残り`;
  clearBtn.disabled = completedCount === 0;
  toggleAll.classList.toggle('all-done', allDone);
  toggleAll.style.display = todos.length === 0 ? 'none' : '';

  if (visible.length === 0) {
    const msg = todos.length === 0 ? 'タスクを追加してください' : 'タスクがありません';
    list.innerHTML = `<li class="empty">${msg}</li>`;
    return;
  }

  list.innerHTML = '';
  visible.forEach(todo => {
    const li = document.createElement('li');
    li.className = `todo-item${todo.completed ? ' done' : ''}`;
    li.dataset.id = todo.id;
    li.innerHTML = `
      <button class="check-btn${todo.completed ? ' done' : ''}" data-id="${todo.id}" aria-label="完了切替"></button>
      <span class="todo-text">${escapeHtml(todo.text)}</span>
      <button class="del-btn" data-id="${todo.id}" aria-label="削除">✕</button>
    `;
    list.appendChild(li);
  });
}

addBtn.addEventListener('click', addTodo);
input.addEventListener('keydown', e => { if (e.key === 'Enter') addTodo(); });
clearBtn.addEventListener('click', clearCompleted);
toggleAll.addEventListener('click', toggleAllTodos);
filterBtns.forEach(btn => btn.addEventListener('click', () => setFilter(btn.dataset.filter)));

list.addEventListener('click', e => {
  const checkBtn = e.target.closest('.check-btn');
  const delBtn   = e.target.closest('.del-btn');
  if (checkBtn) toggleTodo(Number(checkBtn.dataset.id));
  if (delBtn)   deleteTodo(Number(delBtn.dataset.id));
});

list.addEventListener('dblclick', e => {
  const span = e.target.closest('.todo-text');
  if (!span) return;
  const li = span.closest('.todo-item');
  if (!li) return;
  startEdit(li, Number(li.dataset.id));
});

render();
