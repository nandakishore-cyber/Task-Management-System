/* ===== DOM REFERENCES ===== */
const taskForm       = document.getElementById('taskForm');
const taskTitle      = document.getElementById('taskTitle');
const taskDescription= document.getElementById('taskDescription');
const taskPriority   = document.getElementById('taskPriority');
const taskCategory   = document.getElementById('taskCategory');
const taskDueDate    = document.getElementById('taskDueDate');
const tasksContainer = document.getElementById('tasksContainer');
const totalCount     = document.getElementById('totalCount');
const pendingCount   = document.getElementById('pendingCount');
const completedCount = document.getElementById('completedCount');
const overdueCount   = document.getElementById('overdueCount');
const searchInput    = document.getElementById('searchInput');
const filterButtons  = document.querySelectorAll('.filter-btn');
const themeToggle    = document.getElementById('themeToggle');
const toast          = document.getElementById('toast');
const sortSelect     = document.getElementById('sortSelect');
const progressBar    = document.getElementById('progressBar');
const progressLabel  = document.getElementById('progressLabel');
const modalOverlay   = document.getElementById('modalOverlay');
const openFormBtn    = document.getElementById('openFormBtn');
const closeModalBtn  = document.getElementById('closeModal');
const cancelBtn      = document.getElementById('cancelBtn');
const sidebarEl      = document.getElementById('sidebar');
const sidebarToggle  = document.getElementById('sidebarToggle');
const mainContent    = document.querySelector('.main-content');
const exportBtn      = document.getElementById('exportBtn');
const categoryItems  = document.querySelectorAll('.category-item');
const pageTitle      = document.getElementById('pageTitle');
const pageSubtitle   = document.getElementById('pageSubtitle');
const sOverdue       = document.getElementById('sOverdue');
const sDueToday      = document.getElementById('sDueToday');
const addTaskBtn     = document.getElementById('addTaskBtn');
const modalTitle     = document.getElementById('modalTitle');

/* ===== STATE ===== */
let tasks          = [];
let currentFilter  = 'all';
let currentCategory= 'all';
let currentSort    = 'newest';
let editTaskId     = null;
let isSidebarOpen  = window.innerWidth > 900;

const STORAGE_KEY = 'taskflow.tasks.v2';
const THEME_KEY   = 'taskflow.theme';
const SIDEBAR_KEY = 'taskflow.sidebar';
const TODAY       = new Date().toISOString().split('T')[0];

const PRIORITY_ORDER = { High: 0, Medium: 1, Low: 2 };

const CATEGORY_LABELS = {
  all: 'All Tasks', Work: 'Work', Personal: 'Personal',
  Health: 'Health', Learning: 'Learning', Finance: 'Finance', Other: 'Other'
};

/* ===== TOAST ===== */
function showToast(message) {
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(toast._t);
  toast._t = setTimeout(() => toast.classList.remove('show'), 2400);
}

/* ===== STORAGE ===== */
function saveTasks() { localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks)); }

function loadTasks() {
  const saved = localStorage.getItem(STORAGE_KEY);
  tasks = saved ? JSON.parse(saved) : [];
  // Back-compat: add category if missing
  tasks = tasks.map(t => ({ category: 'Other', ...t }));
}

/* ===== THEME ===== */
function saveTheme(theme) { localStorage.setItem(THEME_KEY, theme); }

function loadTheme() {
  const saved = localStorage.getItem(THEME_KEY) || 'dark';
  applyTheme(saved);
}

function applyTheme(theme) {
  if (theme === 'light') {
    document.body.classList.add('light');
    themeToggle.textContent = '🌙';
  } else {
    document.body.classList.remove('light');
    themeToggle.textContent = '☀️';
  }
}

function toggleTheme() {
  const isLight = document.body.classList.toggle('light');
  themeToggle.textContent = isLight ? '🌙' : '☀️';
  saveTheme(isLight ? 'light' : 'dark');
}

/* ===== SIDEBAR ===== */
function setSidebar(open) {
  isSidebarOpen = open;
  if (window.innerWidth > 900) {
    sidebarEl.classList.toggle('collapsed', !open);
    mainContent.classList.toggle('expanded', !open);
  } else {
    sidebarEl.classList.toggle('open', open);
  }
  localStorage.setItem(SIDEBAR_KEY, open ? '1' : '0');
}

function loadSidebar() {
  const saved = localStorage.getItem(SIDEBAR_KEY);
  const defaultOpen = window.innerWidth > 900;
  setSidebar(saved !== null ? saved === '1' : defaultOpen);
}

/* ===== DATE HELPERS ===== */
function isOverdue(task) {
  return !task.completed && task.dueDate && task.dueDate < TODAY;
}

function isDueToday(task) {
  return !task.completed && task.dueDate === TODAY;
}

/* ===== SORT ===== */
function sortTasks(list) {
  return [...list].sort((a, b) => {
    switch (currentSort) {
      case 'oldest':   return a.id.localeCompare(b.id);
      case 'newest':   return b.id.localeCompare(a.id);
      case 'due-asc':  return (a.dueDate || '').localeCompare(b.dueDate || '');
      case 'due-desc': return (b.dueDate || '').localeCompare(a.dueDate || '');
      case 'priority': return (PRIORITY_ORDER[a.priority] ?? 1) - (PRIORITY_ORDER[b.priority] ?? 1);
      case 'alpha':    return a.title.localeCompare(b.title);
      default:         return 0;
    }
  });
}

/* ===== FILTER ===== */
function applyFilters() {
  const query = searchInput.value.trim().toLowerCase();
  return tasks.filter(task => {
    const catOk = currentCategory === 'all' || task.category === currentCategory;
    const searchOk = task.title.toLowerCase().includes(query) ||
                     (task.description || '').toLowerCase().includes(query);
    let filterOk = true;
    if (currentFilter === 'completed') filterOk = task.completed;
    else if (currentFilter === 'pending')   filterOk = !task.completed;
    else if (currentFilter === 'overdue')   filterOk = isOverdue(task);
    return catOk && searchOk && filterOk;
  });
}

/* ===== RENDER ===== */
function createTaskCard(task) {
  const overdue = isOverdue(task);
  const dueToday = isDueToday(task);

  const card = document.createElement('article');
  card.className = 'task-card' +
    (task.completed ? ' completed-card' : '') +
    (overdue ? ' overdue-card' : '');

  // TOP ROW
  const top = document.createElement('div');
  top.className = 'task-card-top';

  const titleRow = document.createElement('div');
  titleRow.className = 'task-title-row';

  const checkbox = document.createElement('input');
  checkbox.type = 'checkbox';
  checkbox.className = 'task-checkbox';
  checkbox.checked = task.completed;
  checkbox.addEventListener('change', () => toggleComplete(task.id));

  const h3 = document.createElement('h3');
  h3.textContent = task.title;

  titleRow.appendChild(checkbox);
  titleRow.appendChild(h3);

  const actions = document.createElement('div');
  actions.className = 'task-actions';

  const editBtn = document.createElement('button');
  editBtn.className = 'act-btn edit';
  editBtn.textContent = 'Edit';
  editBtn.title = 'Edit task';
  editBtn.addEventListener('click', () => startEdit(task.id));

  const deleteBtn = document.createElement('button');
  deleteBtn.className = 'act-btn delete';
  deleteBtn.textContent = 'Delete';
  deleteBtn.title = 'Delete task';
  deleteBtn.addEventListener('click', () => deleteTask(task.id));

  actions.appendChild(editBtn);
  actions.appendChild(deleteBtn);

  top.appendChild(titleRow);
  top.appendChild(actions);

  // DESCRIPTION
  const desc = document.createElement('p');
  desc.className = 'task-desc';
  desc.textContent = task.description || 'No description.';

  // META PILLS
  const meta = document.createElement('div');
  meta.className = 'task-meta';

  // Status
  const statusPill = document.createElement('span');
  if (overdue) {
    statusPill.className = 'pill pill-overdue';
    statusPill.textContent = '⚠ Overdue';
  } else if (task.completed) {
    statusPill.className = 'pill pill-completed';
    statusPill.textContent = '✓ Done';
  } else if (dueToday) {
    statusPill.className = 'pill pill-overdue';
    statusPill.textContent = '⏰ Due Today';
  } else {
    statusPill.className = 'pill pill-pending';
    statusPill.textContent = '● Pending';
  }

  // Priority
  const priPill = document.createElement('span');
  priPill.className = `pill pill-${task.priority.toLowerCase()}`;
  priPill.textContent = task.priority;

  // Category
  const catPill = document.createElement('span');
  catPill.className = 'pill pill-cat';
  catPill.textContent = task.category;

  // Due Date
  const duePill = document.createElement('span');
  duePill.className = 'pill pill-due';
  duePill.textContent = `📅 ${task.dueDate}`;

  meta.appendChild(statusPill);
  meta.appendChild(priPill);
  meta.appendChild(catPill);
  meta.appendChild(duePill);

  card.appendChild(top);
  card.appendChild(desc);
  card.appendChild(meta);
  return card;
}

function renderTasks() {
  const filtered = sortTasks(applyFilters());

  tasksContainer.innerHTML = '';

  if (filtered.length === 0) {
    const empty = document.createElement('div');
    empty.className = 'empty-state';
    empty.innerHTML = `<span class="empty-icon">📋</span><p>No tasks here. Add one to get started.</p>`;
    tasksContainer.appendChild(empty);
  } else {
    filtered.forEach(t => tasksContainer.appendChild(createTaskCard(t)));
  }

  updateStats();
  updatePageTitle();
}

/* ===== STATS ===== */
function updateStats() {
  const total     = tasks.length;
  const completed = tasks.filter(t => t.completed).length;
  const pending   = total - completed;
  const overdue   = tasks.filter(isOverdue).length;
  const dueToday  = tasks.filter(isDueToday).length;

  totalCount.textContent     = total;
  pendingCount.textContent   = pending;
  completedCount.textContent = completed;
  overdueCount.textContent   = overdue;

  sOverdue.textContent  = overdue;
  sDueToday.textContent = dueToday;

  // Progress bar
  const pct = total === 0 ? 0 : Math.round((completed / total) * 100);
  progressBar.style.width  = pct + '%';
  progressLabel.textContent = pct + '% complete';

  // Category badges
  document.querySelectorAll('.category-item').forEach(item => {
    const cat  = item.dataset.category;
    const badge = item.querySelector('.cat-badge');
    if (!badge) return;
    if (cat === 'all') {
      badge.textContent = total;
    } else {
      badge.textContent = tasks.filter(t => t.category === cat).length;
    }
  });
}

function updatePageTitle() {
  const catLabel  = CATEGORY_LABELS[currentCategory] || currentCategory;
  const filterMap = { all: '', pending: ' · Pending', completed: ' · Done', overdue: ' · Overdue' };
  pageTitle.textContent    = catLabel + (filterMap[currentFilter] || '');
  pageSubtitle.textContent = applyFilters().length + ' task(s) shown';
}

/* ===== FORM / MODAL ===== */
function openModal(editMode = false) {
  modalTitle.textContent = editMode ? 'Edit Task' : 'New Task';
  addTaskBtn.textContent  = editMode ? 'Update Task' : 'Add Task';
  modalOverlay.classList.add('open');
  taskTitle.focus();
}

function closeModal() {
  modalOverlay.classList.remove('open');
  resetForm();
}

function resetForm() {
  taskForm.reset();
  taskPriority.value = 'Medium';
  taskCategory.value = 'Work';
  taskDueDate.value  = TODAY;
  editTaskId = null;
}

function addOrUpdateTask(e) {
  e.preventDefault();

  const title       = taskTitle.value.trim();
  const description = taskDescription.value.trim();
  const priority    = taskPriority.value;
  const category    = taskCategory.value;
  const dueDate     = taskDueDate.value;

  if (!title || !dueDate) {
    showToast('Please fill in title and due date.');
    return;
  }

  if (editTaskId) {
    tasks = tasks.map(t =>
      t.id === editTaskId ? { ...t, title, description, priority, category, dueDate } : t
    );
    showToast('Task updated ✓');
  } else {
    tasks.unshift({ id: Date.now().toString(), title, description, priority, category, dueDate, completed: false });
    showToast('Task added ✓');
  }

  saveTasks();
  renderTasks();
  closeModal();
}

/* ===== TASK ACTIONS ===== */
function deleteTask(id) {
  if (!confirm('Delete this task?')) return;
  tasks = tasks.filter(t => t.id !== id);
  saveTasks();
  renderTasks();
  showToast('Task deleted');
}

function startEdit(id) {
  const task = tasks.find(t => t.id === id);
  if (!task) return;
  taskTitle.value       = task.title;
  taskDescription.value = task.description || '';
  taskPriority.value    = task.priority;
  taskCategory.value    = task.category || 'Other';
  taskDueDate.value     = task.dueDate;
  editTaskId = id;
  openModal(true);
}

function toggleComplete(id) {
  tasks = tasks.map(t => t.id === id ? { ...t, completed: !t.completed } : t);
  saveTasks();
  renderTasks();
  const task = tasks.find(t => t.id === id);
  showToast(task.completed ? 'Marked complete ✓' : 'Marked pending');
}

/* ===== FILTER BUTTONS ===== */
function changeFilter(e) {
  const f = e.target.dataset.filter;
  if (!f) return;
  currentFilter = f;
  filterButtons.forEach(b => b.classList.toggle('active', b.dataset.filter === f));
  renderTasks();
}

/* ===== CATEGORY NAV ===== */
function changeCategory(cat) {
  currentCategory = cat;
  categoryItems.forEach(item => item.classList.toggle('active', item.dataset.category === cat));
  renderTasks();
  // On mobile, close sidebar after selection
  if (window.innerWidth <= 900) setSidebar(false);
}

/* ===== EXPORT CSV ===== */
function exportCSV() {
  const header = ['Title', 'Description', 'Priority', 'Category', 'Due Date', 'Status'];
  const rows = tasks.map(t => [
    `"${t.title.replace(/"/g, '""')}"`,
    `"${(t.description || '').replace(/"/g, '""')}"`,
    t.priority,
    t.category,
    t.dueDate,
    t.completed ? 'Completed' : isOverdue(t) ? 'Overdue' : 'Pending'
  ].join(','));

  const csv = [header.join(','), ...rows].join('\n');
  const blob = new Blob([csv], { type: 'text/csv' });
  const url  = URL.createObjectURL(blob);
  const a    = document.createElement('a');
  a.href     = url;
  a.download = `taskflow-export-${TODAY}.csv`;
  a.click();
  URL.revokeObjectURL(url);
  showToast('Tasks exported as CSV ✓');
}

/* ===== KEYBOARD SHORTCUTS ===== */
document.addEventListener('keydown', e => {
  if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
    e.preventDefault();
    searchInput.focus();
  }
  if ((e.ctrlKey || e.metaKey) && e.key === 'n') {
    e.preventDefault();
    openModal();
  }
  if (e.key === 'Escape') {
    closeModal();
    searchInput.blur();
  }
});

/* ===== EVENT BINDINGS ===== */
taskForm.addEventListener('submit', addOrUpdateTask);
searchInput.addEventListener('input', renderTasks);
filterButtons.forEach(b => b.addEventListener('click', changeFilter));
sortSelect.addEventListener('change', () => { currentSort = sortSelect.value; renderTasks(); });
themeToggle.addEventListener('click', toggleTheme);
openFormBtn.addEventListener('click', () => openModal());
closeModalBtn.addEventListener('click', closeModal);
cancelBtn.addEventListener('click', closeModal);
sidebarToggle.addEventListener('click', () => setSidebar(!isSidebarOpen));
exportBtn.addEventListener('click', exportCSV);
categoryItems.forEach(item => item.addEventListener('click', () => changeCategory(item.dataset.category)));

modalOverlay.addEventListener('click', e => {
  if (e.target === modalOverlay) closeModal();
});

window.addEventListener('resize', () => {
  if (window.innerWidth > 900) {
    sidebarEl.classList.remove('open');
    if (isSidebarOpen) {
      sidebarEl.classList.remove('collapsed');
      mainContent.classList.remove('expanded');
    }
  }
});

/* ===== INIT ===== */
function init() {
  loadTheme();
  loadSidebar();
  taskDueDate.min   = TODAY;
  taskDueDate.value = TODAY;
  loadTasks();
  renderTasks();
}

init();
