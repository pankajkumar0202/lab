/* ============================================================
   SMART STUDY PLANNER — SCRIPT.JS
   Sections: variables, localStorage helpers, init/seed data,
   navigation, toasts, modals, tasks, subjects, schedule, notes,
   pomodoro, progress & dashboard, daily goal, streak, settings,
   event listeners.
   ============================================================ */

/* ================= 1. VARIABLES & STATE ================= */

const STORAGE_KEYS = {
  tasks: 'studyTasks',
  subjects: 'studySubjects',
  notes: 'studyNotes',
  schedule: 'studySchedule',
  settings: 'studySettings',
  streak: 'studyStreak',
  pomodoro: 'pomodoroSettings',
  seeded: 'studySeeded'
};

// In-memory state, mirrored to LocalStorage on every change.
let state = {
  tasks: [],
  subjects: [],
  notes: [],
  schedule: [],
  settings: { theme: 'light', profileName: 'Student', dailyGoal: 120 },
  streak: { count: 0, lastStudyDate: null },
  pomodoro: { focusMinutes: 25, breakMinutes: 5, sessionsToday: 0, minutesToday: 0, lastActivityDate: null }
};

// Task list filters
let currentTab = 'all';          // all | today | upcoming | completed
let currentFilter = 'all';       // all | pending | completed | high
let currentSearch = '';

let currentNoteSearch = '';

// Pomodoro timer runtime (not persisted mid-session)
let timerInterval = null;
let timerMode = 'focus';         // focus | break
let timerSecondsLeft = 25 * 60;
let timerTotalSeconds = 25 * 60;
let timerRunning = false;

/* ================= 2. LOCALSTORAGE HELPERS ================= */

function saveData(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (err) {
    console.error('LocalStorage save failed for', key, err);
    showToast('Could not save data. Your browser storage may be full.', 'error');
    return false;
  }
}

function loadData(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) return fallback;
    const parsed = JSON.parse(raw);
    return parsed === null || parsed === undefined ? fallback : parsed;
  } catch (err) {
    console.error('LocalStorage load failed for', key, err);
    return fallback;
  }
}

function generateId(prefix) {
  return prefix + '_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

function todayISODate() {
  const d = new Date();
  const offset = d.getTimezoneOffset();
  const local = new Date(d.getTime() - offset * 60000);
  return local.toISOString().slice(0, 10);
}

function loadAllData() {
  state.tasks = loadData(STORAGE_KEYS.tasks, []);
  state.subjects = loadData(STORAGE_KEYS.subjects, []);
  state.notes = loadData(STORAGE_KEYS.notes, []);
  state.schedule = loadData(STORAGE_KEYS.schedule, []);
  state.settings = loadData(STORAGE_KEYS.settings, state.settings);
  state.streak = loadData(STORAGE_KEYS.streak, state.streak);
  state.pomodoro = loadData(STORAGE_KEYS.pomodoro, state.pomodoro);
}

/* ================= 3. INITIALIZATION / SEED DATA ================= */

function seedSampleDataIfFirstRun() {
  const alreadySeeded = loadData(STORAGE_KEYS.seeded, false);
  if (alreadySeeded) return;

  const mathId = generateId('subj');
  const scienceId = generateId('subj');
  const historyId = generateId('subj');

  state.subjects = [
    { id: mathId, name: 'Mathematics', color: '#4f46e5' },
    { id: scienceId, name: 'Science', color: '#0ea5e9' },
    { id: historyId, name: 'History', color: '#16a34a' }
  ];

  const today = todayISODate();

  state.tasks = [
    {
      id: generateId('task'),
      title: 'Finish algebra worksheet',
      subject: mathId,
      description: 'Complete exercises 1 through 20 on quadratic equations.',
      dueDate: today,
      priority: 'high',
      estimatedTime: 45,
      completed: false,
      createdAt: Date.now()
    },
    {
      id: generateId('task'),
      title: 'Read chapter 4: Cells',
      subject: scienceId,
      description: 'Read and take notes on cell structure and function.',
      dueDate: today,
      priority: 'medium',
      estimatedTime: 30,
      completed: false,
      createdAt: Date.now()
    },
    {
      id: generateId('task'),
      title: 'Review WWII timeline',
      subject: historyId,
      description: 'Go over key dates and events for the upcoming quiz.',
      dueDate: today,
      priority: 'low',
      estimatedTime: 20,
      completed: true,
      completedAt: Date.now(),
      createdAt: Date.now()
    }
  ];

  state.notes = [
    {
      id: generateId('note'),
      title: 'Welcome to Smart Study Planner!',
      content: 'This is a sample note. Use Notes to jot down anything you want to remember — formulas, summaries, or reminders. Edit or delete this note anytime.',
      createdAt: Date.now(),
      updatedAt: Date.now()
    }
  ];

  state.schedule = [
    {
      id: generateId('sched'),
      subject: mathId,
      topic: 'Practice problems',
      date: today,
      start: '16:00',
      end: '17:00'
    }
  ];

  saveData(STORAGE_KEYS.tasks, state.tasks);
  saveData(STORAGE_KEYS.subjects, state.subjects);
  saveData(STORAGE_KEYS.notes, state.notes);
  saveData(STORAGE_KEYS.schedule, state.schedule);
  saveData(STORAGE_KEYS.seeded, true);
}

/* ================= 4. TOAST NOTIFICATIONS ================= */

function showToast(message, type) {
  const container = document.getElementById('toastContainer');
  const toast = document.createElement('div');
  toast.className = 'toast' + (type === 'success' ? ' toast-success' : type === 'error' ? ' toast-error' : '');
  toast.textContent = message;
  container.appendChild(toast);

  setTimeout(() => {
    toast.classList.add('is-leaving');
    setTimeout(() => toast.remove(), 220);
  }, 3200);
}

/* Browser notification with in-app toast fallback */
function notifyUser(title, body) {
  if (typeof Notification !== 'undefined') {
    if (Notification.permission === 'granted') {
      try { new Notification(title, { body }); return; } catch (e) { /* fall through to toast */ }
    } else if (Notification.permission !== 'denied') {
      Notification.requestPermission().then(permission => {
        if (permission === 'granted') {
          try { new Notification(title, { body }); } catch (e) { showToast(title + ': ' + body, 'success'); }
        } else {
          showToast(title + ': ' + body, 'success');
        }
      });
      return;
    }
  }
  showToast(title + ': ' + body, 'success');
}

/* ================= 5. MODAL HELPERS ================= */

function openModal(overlayId) {
  const overlay = document.getElementById(overlayId);
  overlay.classList.add('is-open');
  const firstInput = overlay.querySelector('input, select, textarea, button');
  if (firstInput) setTimeout(() => firstInput.focus(), 40);
}

function closeModal(overlayId) {
  document.getElementById(overlayId).classList.remove('is-open');
}

document.addEventListener('click', (e) => {
  if (e.target.matches('[data-close-modal]')) {
    closeModal(e.target.getAttribute('data-close-modal'));
  }
  if (e.target.classList.contains('modal-overlay')) {
    e.target.classList.remove('is-open');
  }
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    document.querySelectorAll('.modal-overlay.is-open').forEach(m => m.classList.remove('is-open'));
  }
});

/* Generic confirm dialog. Returns via callback rather than blocking. */
function confirmAction(message, onConfirm) {
  document.getElementById('confirmModalMessage').textContent = message;
  openModal('confirmModalOverlay');
  const btn = document.getElementById('confirmModalConfirmBtn');
  const handler = () => {
    closeModal('confirmModalOverlay');
    btn.removeEventListener('click', handler);
    onConfirm();
  };
  btn.addEventListener('click', handler);
}

/* ================= 6. NAVIGATION ================= */

function switchPage(pageName) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('is-active'));
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('is-active'));

  const targetPage = document.getElementById('page-' + pageName);
  const targetNav = document.querySelector('.nav-item[data-page="' + pageName + '"]');
  if (targetPage) targetPage.classList.add('is-active');
  if (targetNav) targetNav.classList.add('is-active');

  const titles = {
    dashboard: 'Dashboard', tasks: 'Tasks', schedule: 'Schedule', subjects: 'Subjects',
    pomodoro: 'Pomodoro', notes: 'Notes', progress: 'Progress', settings: 'Settings'
  };
  document.getElementById('topbarTitle').textContent = titles[pageName] || 'Dashboard';

  closeSidebarMobile();

  // Refresh relevant sections when navigating
  if (pageName === 'tasks') renderTasks();
  if (pageName === 'subjects') renderSubjects();
  if (pageName === 'schedule') renderSchedule();
  if (pageName === 'notes') renderNotes();
  if (pageName === 'progress') renderProgressPage();
  if (pageName === 'settings') renderSettingsPage();
}

function openSidebarMobile() {
  document.getElementById('sidebar').classList.add('is-open');
  document.getElementById('sidebarOverlay').classList.add('is-open');
  document.getElementById('hamburgerBtn').setAttribute('aria-expanded', 'true');
}
function closeSidebarMobile() {
  document.getElementById('sidebar').classList.remove('is-open');
  document.getElementById('sidebarOverlay').classList.remove('is-open');
  document.getElementById('hamburgerBtn').setAttribute('aria-expanded', 'false');
}

/* ================= 7. SUBJECT HELPERS ================= */

function getSubjectById(id) {
  return state.subjects.find(s => s.id === id);
}
function getSubjectName(id) {
  const s = getSubjectById(id);
  return s ? s.name : 'No subject';
}
function getSubjectColor(id) {
  const s = getSubjectById(id);
  return s ? s.color : '#4f46e5';
}

function populateSubjectSelect(selectEl, selectedId) {
  selectEl.innerHTML = '';
  if (state.subjects.length === 0) {
    const opt = document.createElement('option');
    opt.value = '';
    opt.textContent = 'No subjects yet — add one first';
    selectEl.appendChild(opt);
    return;
  }
  state.subjects.forEach(subj => {
    const opt = document.createElement('option');
    opt.value = subj.id;
    opt.textContent = subj.name;
    if (subj.id === selectedId) opt.selected = true;
    selectEl.appendChild(opt);
  });
}

/* ================= 8. TASKS ================= */

function addTask(taskData) {
  const task = {
    id: generateId('task'),
    title: taskData.title,
    subject: taskData.subject,
    description: taskData.description || '',
    dueDate: taskData.dueDate,
    priority: taskData.priority,
    estimatedTime: taskData.estimatedTime,
    completed: false,
    createdAt: Date.now()
  };
  state.tasks.unshift(task);
  saveData(STORAGE_KEYS.tasks, state.tasks);
  renderAll();
  showToast('Task added successfully.', 'success');
}

function editTaskData(taskId, updates) {
  const task = state.tasks.find(t => t.id === taskId);
  if (!task) return;
  Object.assign(task, updates);
  saveData(STORAGE_KEYS.tasks, state.tasks);
  renderAll();
  showToast('Task updated.', 'success');
}

function deleteTask(taskId) {
  confirmAction('Delete this task? This cannot be undone.', () => {
    state.tasks = state.tasks.filter(t => t.id !== taskId);
    saveData(STORAGE_KEYS.tasks, state.tasks);
    renderAll();
    showToast('Task deleted.', 'success');
  });
}

function completeTask(taskId, isCompleted) {
  const task = state.tasks.find(t => t.id === taskId);
  if (!task) return;
  task.completed = isCompleted;
  task.completedAt = isCompleted ? Date.now() : null;
  saveData(STORAGE_KEYS.tasks, state.tasks);

  if (isCompleted) {
    registerStudyActivity();
  }
  renderAll();
}

function openTaskModalForAdd() {
  if (state.subjects.length === 0) {
    showToast('Add a subject first before creating tasks.', 'error');
    switchPage('subjects');
    return;
  }
  document.getElementById('taskForm').reset();
  document.getElementById('taskIdInput').value = '';
  document.getElementById('taskModalTitle').textContent = 'Add Task';
  document.getElementById('taskFormSubmit').textContent = 'Add Task';
  document.getElementById('taskFormError').textContent = '';
  populateSubjectSelect(document.getElementById('taskSubjectInput'));
  document.getElementById('taskDueInput').value = todayISODate();
  document.getElementById('taskTimeInput').value = 30;
  openModal('taskModalOverlay');
}

function openTaskModalForEdit(taskId) {
  const task = state.tasks.find(t => t.id === taskId);
  if (!task) return;
  document.getElementById('taskModalTitle').textContent = 'Edit Task';
  document.getElementById('taskFormSubmit').textContent = 'Save Changes';
  document.getElementById('taskFormError').textContent = '';
  document.getElementById('taskIdInput').value = task.id;
  document.getElementById('taskTitleInput').value = task.title;
  populateSubjectSelect(document.getElementById('taskSubjectInput'), task.subject);
  document.getElementById('taskDescInput').value = task.description || '';
  document.getElementById('taskDueInput').value = task.dueDate;
  document.getElementById('taskPriorityInput').value = task.priority;
  document.getElementById('taskTimeInput').value = task.estimatedTime;
  openModal('taskModalOverlay');
}

function handleTaskFormSubmit(e) {
  e.preventDefault();
  const id = document.getElementById('taskIdInput').value;
  const title = document.getElementById('taskTitleInput').value.trim();
  const subject = document.getElementById('taskSubjectInput').value;
  const description = document.getElementById('taskDescInput').value.trim();
  const dueDate = document.getElementById('taskDueInput').value;
  const priority = document.getElementById('taskPriorityInput').value;
  const estimatedTime = parseInt(document.getElementById('taskTimeInput').value, 10);
  const errorEl = document.getElementById('taskFormError');

  if (!title) { errorEl.textContent = 'Please enter a task title.'; return; }
  if (!subject) { errorEl.textContent = 'Please choose a subject.'; return; }
  if (!dueDate) { errorEl.textContent = 'Please pick a due date.'; return; }
  if (isNaN(estimatedTime) || estimatedTime <= 0) { errorEl.textContent = 'Estimated time must be a positive number.'; return; }

  errorEl.textContent = '';
  const payload = { title, subject, description, dueDate, priority, estimatedTime };

  if (id) {
    editTaskData(id, payload);
  } else {
    addTask(payload);
  }
  closeModal('taskModalOverlay');
}

function taskMatchesTab(task, tab) {
  const today = todayISODate();
  if (tab === 'today') return task.dueDate === today && !task.completed;
  if (tab === 'upcoming') return task.dueDate > today && !task.completed;
  if (tab === 'completed') return task.completed;
  return true; // all
}

function taskMatchesFilter(task, filter) {
  if (filter === 'pending') return !task.completed;
  if (filter === 'completed') return task.completed;
  if (filter === 'high') return task.priority === 'high';
  return true;
}

function taskMatchesSearch(task, query) {
  if (!query) return true;
  const q = query.toLowerCase();
  return task.title.toLowerCase().includes(q) || getSubjectName(task.subject).toLowerCase().includes(q);
}

function buildTaskItemElement(task) {
  const li = document.createElement('li');
  li.className = 'task-item' + (task.completed ? ' is-completed' : '');

  const checkbox = document.createElement('input');
  checkbox.type = 'checkbox';
  checkbox.className = 'task-checkbox';
  checkbox.checked = task.completed;
  checkbox.setAttribute('aria-label', 'Mark "' + task.title + '" as ' + (task.completed ? 'incomplete' : 'complete'));
  checkbox.addEventListener('change', () => completeTask(task.id, checkbox.checked));

  const body = document.createElement('div');
  body.className = 'task-body';

  const titleEl = document.createElement('p');
  titleEl.className = 'task-title';
  titleEl.textContent = task.title;

  const meta = document.createElement('div');
  meta.className = 'task-meta';

  const subjBadge = document.createElement('span');
  subjBadge.className = 'badge';
  subjBadge.textContent = getSubjectName(task.subject);

  const dueBadge = document.createElement('span');
  dueBadge.className = 'badge';
  dueBadge.textContent = 'Due ' + task.dueDate;

  const priorityBadge = document.createElement('span');
  priorityBadge.className = 'badge badge-priority-' + task.priority;
  priorityBadge.textContent = task.priority.charAt(0).toUpperCase() + task.priority.slice(1) + ' priority';

  const timeBadge = document.createElement('span');
  timeBadge.className = 'badge';
  timeBadge.textContent = task.estimatedTime + ' min';

  meta.append(subjBadge, dueBadge, priorityBadge, timeBadge);
  body.append(titleEl, meta);

  const actions = document.createElement('div');
  actions.className = 'task-actions';

  const editBtn = document.createElement('button');
  editBtn.className = 'icon-btn';
  editBtn.type = 'button';
  editBtn.setAttribute('aria-label', 'Edit task ' + task.title);
  editBtn.textContent = '✏️';
  editBtn.addEventListener('click', () => openTaskModalForEdit(task.id));

  const delBtn = document.createElement('button');
  delBtn.className = 'icon-btn danger';
  delBtn.type = 'button';
  delBtn.setAttribute('aria-label', 'Delete task ' + task.title);
  delBtn.textContent = '🗑️';
  delBtn.addEventListener('click', () => deleteTask(task.id));

  actions.append(editBtn, delBtn);
  li.append(checkbox, body, actions);
  return li;
}

function renderTasks() {
  // Dashboard "today" list
  const todayList = document.getElementById('todayTaskList');
  const todayTasks = state.tasks.filter(t => t.dueDate === todayISODate());
  todayList.innerHTML = '';
  if (todayTasks.length === 0) {
    todayList.innerHTML = '<li class="empty-state">No tasks yet. Start planning your study schedule!</li>';
  } else {
    todayTasks.forEach(t => todayList.appendChild(buildTaskItemElement(t)));
  }

  // Tasks page list
  const pageList = document.getElementById('tasksPageList');
  let filtered = state.tasks.filter(t =>
    taskMatchesTab(t, currentTab) &&
    taskMatchesFilter(t, currentFilter) &&
    taskMatchesSearch(t, currentSearch)
  );
  pageList.innerHTML = '';
  if (filtered.length === 0) {
    pageList.innerHTML = '<li class="empty-state">No tasks yet. Start planning your study schedule!</li>';
  } else {
    filtered.forEach(t => pageList.appendChild(buildTaskItemElement(t)));
  }
}

/* ================= 9. SUBJECTS ================= */

function addSubject(name, color) {
  const subject = { id: generateId('subj'), name, color };
  state.subjects.push(subject);
  saveData(STORAGE_KEYS.subjects, state.subjects);
  renderAll();
  showToast('Subject added.', 'success');
}

function editSubjectData(id, updates) {
  const subject = getSubjectById(id);
  if (!subject) return;
  Object.assign(subject, updates);
  saveData(STORAGE_KEYS.subjects, state.subjects);
  renderAll();
  showToast('Subject updated.', 'success');
}

function deleteSubject(id) {
  const hasTasks = state.tasks.some(t => t.subject === id);
  const message = hasTasks
    ? 'This subject has tasks linked to it. Deleting it will keep those tasks but remove the subject label. Continue?'
    : 'Delete this subject?';
  confirmAction(message, () => {
    state.subjects = state.subjects.filter(s => s.id !== id);
    saveData(STORAGE_KEYS.subjects, state.subjects);
    renderAll();
    showToast('Subject deleted.', 'success');
  });
}

function openSubjectModalForAdd() {
  document.getElementById('subjectForm').reset();
  document.getElementById('subjectIdInput').value = '';
  document.getElementById('subjectModalTitle').textContent = 'Add Subject';
  document.getElementById('subjectFormSubmit').textContent = 'Add Subject';
  document.getElementById('subjectFormError').textContent = '';
  document.getElementById('subjectColorInput').value = '#4f46e5';
  openModal('subjectModalOverlay');
}

function openSubjectModalForEdit(id) {
  const subject = getSubjectById(id);
  if (!subject) return;
  document.getElementById('subjectModalTitle').textContent = 'Edit Subject';
  document.getElementById('subjectFormSubmit').textContent = 'Save Changes';
  document.getElementById('subjectFormError').textContent = '';
  document.getElementById('subjectIdInput').value = subject.id;
  document.getElementById('subjectNameInput').value = subject.name;
  document.getElementById('subjectColorInput').value = subject.color;
  openModal('subjectModalOverlay');
}

function handleSubjectFormSubmit(e) {
  e.preventDefault();
  const id = document.getElementById('subjectIdInput').value;
  const name = document.getElementById('subjectNameInput').value.trim();
  const color = document.getElementById('subjectColorInput').value;
  const errorEl = document.getElementById('subjectFormError');

  if (!name) { errorEl.textContent = 'Please enter a subject name.'; return; }
  const duplicate = state.subjects.some(s => s.name.toLowerCase() === name.toLowerCase() && s.id !== id);
  if (duplicate) { errorEl.textContent = 'A subject with this name already exists.'; return; }

  errorEl.textContent = '';
  if (id) {
    editSubjectData(id, { name, color });
  } else {
    addSubject(name, color);
  }
  closeModal('subjectModalOverlay');
}

function renderSubjects() {
  const container = document.getElementById('subjectsContainer');
  container.innerHTML = '';

  if (state.subjects.length === 0) {
    container.innerHTML = '<p class="empty-state">No subjects yet. Add a subject to start organizing your tasks!</p>';
    return;
  }

  state.subjects.forEach(subject => {
    const subjectTasks = state.tasks.filter(t => t.subject === subject.id);
    const completedCount = subjectTasks.filter(t => t.completed).length;
    const pct = subjectTasks.length === 0 ? 0 : Math.round((completedCount / subjectTasks.length) * 100);

    const card = document.createElement('div');
    card.className = 'subject-card';
    card.innerHTML = `
      <div class="subject-card-head">
        <span class="subject-name"><span class="subject-dot" style="background:${subject.color}"></span>${escapeHtml(subject.name)}</span>
      </div>
      <div class="subject-stats">
        <div><strong>${subjectTasks.length}</strong>Total</div>
        <div><strong>${completedCount}</strong>Completed</div>
        <div><strong>${pct}%</strong>Progress</div>
      </div>
      <div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div>
      <div class="task-actions" style="margin-top:14px;">
        <button class="icon-btn" type="button" aria-label="Edit ${escapeHtml(subject.name)}" data-edit-subject="${subject.id}">✏️</button>
        <button class="icon-btn danger" type="button" aria-label="Delete ${escapeHtml(subject.name)}" data-delete-subject="${subject.id}">🗑️</button>
      </div>
    `;
    container.appendChild(card);
  });

  container.querySelectorAll('[data-edit-subject]').forEach(btn =>
    btn.addEventListener('click', () => openSubjectModalForEdit(btn.getAttribute('data-edit-subject'))));
  container.querySelectorAll('[data-delete-subject]').forEach(btn =>
    btn.addEventListener('click', () => deleteSubject(btn.getAttribute('data-delete-subject'))));
}

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

/* ================= 10. SCHEDULE ================= */

function addScheduleSession(sessionData) {
  state.schedule.push({ id: generateId('sched'), ...sessionData });
  saveData(STORAGE_KEYS.schedule, state.schedule);
  renderSchedule();
  showToast('Study session added.', 'success');
}

function deleteScheduleSession(id) {
  confirmAction('Delete this study session?', () => {
    state.schedule = state.schedule.filter(s => s.id !== id);
    saveData(STORAGE_KEYS.schedule, state.schedule);
    renderSchedule();
    showToast('Session deleted.', 'success');
  });
}

function handleScheduleFormSubmit(e) {
  e.preventDefault();
  const subject = document.getElementById('scheduleSubjectInput').value;
  const topic = document.getElementById('scheduleTopicInput').value.trim();
  const date = document.getElementById('scheduleDateInput').value;
  const start = document.getElementById('scheduleStartInput').value;
  const end = document.getElementById('scheduleEndInput').value;
  const errorEl = document.getElementById('scheduleFormError');

  if (!subject) { errorEl.textContent = 'Please choose a subject.'; return; }
  if (!date) { errorEl.textContent = 'Please pick a date.'; return; }
  if (!start || !end) { errorEl.textContent = 'Please set both start and end times.'; return; }
  if (start >= end) { errorEl.textContent = 'End time must be after start time.'; return; }

  errorEl.textContent = '';
  addScheduleSession({ subject, topic, date, start, end });
  closeModal('scheduleModalOverlay');
  document.getElementById('scheduleForm').reset();
}

function renderSchedule() {
  const container = document.getElementById('scheduleContainer');
  container.innerHTML = '';

  if (state.schedule.length === 0) {
    container.innerHTML = '<p class="empty-state">No study sessions scheduled yet. Add one to plan your week!</p>';
    return;
  }

  const byDate = {};
  state.schedule.forEach(s => {
    if (!byDate[s.date]) byDate[s.date] = [];
    byDate[s.date].push(s);
  });

  const sortedDates = Object.keys(byDate).sort();

  sortedDates.forEach(date => {
    const dayBlock = document.createElement('div');
    dayBlock.className = 'schedule-day';

    const heading = document.createElement('p');
    heading.className = 'schedule-day-title';
    heading.textContent = formatDateLabel(date);
    dayBlock.appendChild(heading);

    byDate[date]
      .sort((a, b) => a.start.localeCompare(b.start))
      .forEach(session => {
        const item = document.createElement('div');
        item.className = 'schedule-item';
        item.innerHTML = `
          <span class="schedule-time">${session.start} – ${session.end}</span>
          <div class="schedule-info">
            <p class="schedule-subject">${escapeHtml(getSubjectName(session.subject))}</p>
            ${session.topic ? `<p class="schedule-topic">${escapeHtml(session.topic)}</p>` : ''}
          </div>
        `;
        const delBtn = document.createElement('button');
        delBtn.className = 'icon-btn danger';
        delBtn.type = 'button';
        delBtn.setAttribute('aria-label', 'Delete session');
        delBtn.textContent = '🗑️';
        delBtn.addEventListener('click', () => deleteScheduleSession(session.id));
        item.appendChild(delBtn);
        dayBlock.appendChild(item);
      });

    container.appendChild(dayBlock);
  });
}

function formatDateLabel(isoDate) {
  const today = todayISODate();
  const d = new Date(isoDate + 'T00:00:00');
  const label = d.toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' });
  return isoDate === today ? 'Today — ' + label : label;
}

/* ================= 11. NOTES ================= */

function addNote(title, content) {
  const note = { id: generateId('note'), title, content, createdAt: Date.now(), updatedAt: Date.now() };
  state.notes.unshift(note);
  saveData(STORAGE_KEYS.notes, state.notes);
  renderNotes();
  showToast('Note added.', 'success');
}

function editNote(id, title, content) {
  const note = state.notes.find(n => n.id === id);
  if (!note) return;
  note.title = title;
  note.content = content;
  note.updatedAt = Date.now();
  saveData(STORAGE_KEYS.notes, state.notes);
  renderNotes();
  showToast('Note updated.', 'success');
}

function deleteNote(id) {
  confirmAction('Delete this note?', () => {
    state.notes = state.notes.filter(n => n.id !== id);
    saveData(STORAGE_KEYS.notes, state.notes);
    renderNotes();
    showToast('Note deleted.', 'success');
  });
}

function openNoteModalForAdd() {
  document.getElementById('noteForm').reset();
  document.getElementById('noteIdInput').value = '';
  document.getElementById('noteModalTitle').textContent = 'Add Note';
  document.getElementById('noteFormSubmit').textContent = 'Add Note';
  document.getElementById('noteFormError').textContent = '';
  openModal('noteModalOverlay');
}

function openNoteModalForEdit(id) {
  const note = state.notes.find(n => n.id === id);
  if (!note) return;
  document.getElementById('noteModalTitle').textContent = 'Edit Note';
  document.getElementById('noteFormSubmit').textContent = 'Save Changes';
  document.getElementById('noteFormError').textContent = '';
  document.getElementById('noteIdInput').value = note.id;
  document.getElementById('noteTitleInput').value = note.title;
  document.getElementById('noteContentInput').value = note.content;
  openModal('noteModalOverlay');
}

function handleNoteFormSubmit(e) {
  e.preventDefault();
  const id = document.getElementById('noteIdInput').value;
  const title = document.getElementById('noteTitleInput').value.trim();
  const content = document.getElementById('noteContentInput').value.trim();
  const errorEl = document.getElementById('noteFormError');

  if (!title) { errorEl.textContent = 'Please enter a note title.'; return; }
  if (!content) { errorEl.textContent = 'Please write some content for the note.'; return; }

  errorEl.textContent = '';
  if (id) {
    editNote(id, title, content);
  } else {
    addNote(title, content);
  }
  closeModal('noteModalOverlay');
}

function renderNotes() {
  const container = document.getElementById('notesContainer');
  container.innerHTML = '';

  let filtered = state.notes;
  if (currentNoteSearch) {
    const q = currentNoteSearch.toLowerCase();
    filtered = state.notes.filter(n => n.title.toLowerCase().includes(q) || n.content.toLowerCase().includes(q));
  }

  if (filtered.length === 0) {
    container.innerHTML = state.notes.length === 0
      ? '<p class="empty-state">No notes yet. Jot down your first idea or summary!</p>'
      : '<p class="empty-state">No notes match your search.</p>';
    return;
  }

  filtered.forEach(note => {
    const card = document.createElement('div');
    card.className = 'note-card';
    const dateLabel = new Date(note.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
    card.innerHTML = `
      <p class="note-title">${escapeHtml(note.title)}</p>
      <p class="note-date">${dateLabel}</p>
      <p class="note-content">${escapeHtml(note.content)}</p>
    `;
    const actions = document.createElement('div');
    actions.className = 'note-actions';

    const editBtn = document.createElement('button');
    editBtn.className = 'icon-btn';
    editBtn.type = 'button';
    editBtn.setAttribute('aria-label', 'Edit note ' + note.title);
    editBtn.textContent = '✏️';
    editBtn.addEventListener('click', () => openNoteModalForEdit(note.id));

    const delBtn = document.createElement('button');
    delBtn.className = 'icon-btn danger';
    delBtn.type = 'button';
    delBtn.setAttribute('aria-label', 'Delete note ' + note.title);
    delBtn.textContent = '🗑️';
    delBtn.addEventListener('click', () => deleteNote(note.id));

    actions.append(editBtn, delBtn);
    card.appendChild(actions);
    container.appendChild(card);
  });
}

/* ================= 12. POMODORO TIMER ================= */

function formatTime(totalSeconds) {
  const m = Math.floor(totalSeconds / 60).toString().padStart(2, '0');
  const s = Math.floor(totalSeconds % 60).toString().padStart(2, '0');
  return m + ':' + s;
}

function updateTimerDisplay() {
  document.getElementById('timerDisplay').textContent = formatTime(timerSecondsLeft);
  const elapsedPct = timerTotalSeconds === 0 ? 0 : Math.round(((timerTotalSeconds - timerSecondsLeft) / timerTotalSeconds) * 100);
  document.getElementById('timerRing').style.setProperty('--progress', elapsedPct);
  document.getElementById('pomodoroModeLabel').textContent = timerMode === 'focus' ? 'Focus Session' : 'Break Time';
  document.getElementById('pomodoroSessionCount').textContent = 'Sessions completed today: ' + getTodaySessionCount();
}

function getTodaySessionCount() {
  const today = todayISODate();
  return state.pomodoro.lastActivityDate === today ? state.pomodoro.sessionsToday : 0;
}

function resetTimerToMode(mode) {
  timerMode = mode;
  const minutes = mode === 'focus' ? state.pomodoro.focusMinutes : state.pomodoro.breakMinutes;
  timerTotalSeconds = minutes * 60;
  timerSecondsLeft = timerTotalSeconds;
  updateTimerDisplay();
}

function startTimer() {
  if (timerRunning) return;
  timerRunning = true;
  document.getElementById('timerStartBtn').disabled = true;
  document.getElementById('timerPauseBtn').disabled = false;

  timerInterval = setInterval(() => {
    timerSecondsLeft--;
    if (timerSecondsLeft <= 0) {
      handleTimerComplete();
      return;
    }
    updateTimerDisplay();
  }, 1000);
}

function pauseTimer() {
  timerRunning = false;
  clearInterval(timerInterval);
  document.getElementById('timerStartBtn').disabled = false;
  document.getElementById('timerPauseBtn').disabled = true;
}

function resetTimer() {
  pauseTimer();
  resetTimerToMode('focus');
}

function handleTimerComplete() {
  clearInterval(timerInterval);
  timerRunning = false;
  document.getElementById('timerStartBtn').disabled = false;
  document.getElementById('timerPauseBtn').disabled = true;

  const today = todayISODate();
  if (state.pomodoro.lastActivityDate !== today) {
    state.pomodoro.sessionsToday = 0;
    state.pomodoro.minutesToday = 0;
    state.pomodoro.lastActivityDate = today;
  }

  if (timerMode === 'focus') {
    state.pomodoro.sessionsToday += 1;
    state.pomodoro.minutesToday += state.pomodoro.focusMinutes;
    registerStudyActivity();
    notifyUser('Focus session complete!', 'Time for a ' + state.pomodoro.breakMinutes + '-minute break.');
    saveData(STORAGE_KEYS.pomodoro, state.pomodoro);
    resetTimerToMode('break');
    updateDashboard();
  } else {
    notifyUser('Break is over!', 'Ready for another focus session?');
    saveData(STORAGE_KEYS.pomodoro, state.pomodoro);
    resetTimerToMode('focus');
  }
}

function handlePomodoroSettingsSubmit(e) {
  e.preventDefault();
  const focus = parseInt(document.getElementById('focusDurationInput').value, 10);
  const brk = parseInt(document.getElementById('breakDurationInput').value, 10);

  if (isNaN(focus) || focus <= 0 || isNaN(brk) || brk <= 0) {
    showToast('Please enter valid timer durations.', 'error');
    return;
  }

  state.pomodoro.focusMinutes = focus;
  state.pomodoro.breakMinutes = brk;
  saveData(STORAGE_KEYS.pomodoro, state.pomodoro);
  pauseTimer();
  resetTimerToMode('focus');
  showToast('Timer settings saved.', 'success');
}

/* ================= 13. STREAK SYSTEM ================= */

function registerStudyActivity() {
  const today = todayISODate();
  if (state.streak.lastStudyDate === today) {
    return; // already counted today
  }

  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayISO = yesterday.toISOString().slice(0, 10);

  if (state.streak.lastStudyDate === yesterdayISO) {
    state.streak.count += 1;
  } else {
    state.streak.count = 1;
  }
  state.streak.lastStudyDate = today;
  saveData(STORAGE_KEYS.streak, state.streak);
}

/* ================= 14. PROGRESS & DASHBOARD ================= */

function calculateProgress() {
  const total = state.tasks.length;
  const completed = state.tasks.filter(t => t.completed).length;
  const percent = total === 0 ? 0 : Math.round((completed / total) * 100);
  return { total, completed, pending: total - completed, percent };
}

function updateStatistics() {
  const { total, completed, pending } = calculateProgress();
  document.getElementById('statTotal').textContent = total;
  document.getElementById('statCompleted').textContent = completed;
  document.getElementById('statPending').textContent = pending;
  document.getElementById('statStreak').textContent = state.streak.count;
  document.getElementById('sidebarStreak').textContent = state.streak.count;
}

function updateDashboard() {
  updateStatistics();

  const hour = new Date().getHours();
  let greeting = 'Good Morning';
  if (hour >= 12 && hour < 17) greeting = 'Good Afternoon';
  else if (hour >= 17) greeting = 'Good Evening';
  const name = state.settings.profileName || 'Student';
  document.getElementById('greetingText').textContent = greeting + ', ' + name + '! 👋';

  document.getElementById('todayDate').textContent = new Date().toLocaleDateString(undefined, {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
  });

  updateDailyGoalUI();
}

function renderProgressPage() {
  const { total, completed, percent } = calculateProgress();
  document.getElementById('overallCircle').style.setProperty('--pct', percent);
  document.getElementById('overallPercentText').textContent = percent + '%';
  document.getElementById('overallProgressHint').textContent = completed + ' of ' + total + ' tasks completed';

  const container = document.getElementById('progressBySubject');
  container.innerHTML = '';

  if (state.subjects.length === 0) {
    container.innerHTML = '<p class="empty-state">Add subjects to see progress broken down by topic.</p>';
    return;
  }

  state.subjects.forEach(subject => {
    const subjectTasks = state.tasks.filter(t => t.subject === subject.id);
    const completedCount = subjectTasks.filter(t => t.completed).length;
    const pct = subjectTasks.length === 0 ? 0 : Math.round((completedCount / subjectTasks.length) * 100);

    const row = document.createElement('div');
    row.className = 'subject-progress-row';
    row.innerHTML = `
      <div class="subject-progress-head">
        <span>${escapeHtml(subject.name)}</span>
        <span>${completedCount}/${subjectTasks.length} tasks · ${pct}%</span>
      </div>
      <div class="progress-track"><div class="progress-fill" style="width:${pct}%; background:${subject.color}"></div></div>
    `;
    container.appendChild(row);
  });
}

/* ================= 15. DAILY GOAL ================= */

function getStudyMinutesToday() {
  const today = todayISODate();
  const taskMinutes = state.tasks
    .filter(t => t.completed && t.completedAt && todayFromTimestamp(t.completedAt) === today)
    .reduce((sum, t) => sum + (t.estimatedTime || 0), 0);
  const pomodoroMinutes = state.pomodoro.lastActivityDate === today ? state.pomodoro.minutesToday : 0;
  return taskMinutes + pomodoroMinutes;
}

function todayFromTimestamp(ts) {
  const d = new Date(ts);
  const offset = d.getTimezoneOffset();
  const local = new Date(d.getTime() - offset * 60000);
  return local.toISOString().slice(0, 10);
}

function updateDailyGoalUI() {
  const goal = state.settings.dailyGoal || 0;
  const minutesToday = getStudyMinutesToday();
  const pct = goal === 0 ? 0 : Math.min(100, Math.round((minutesToday / goal) * 100));

  document.getElementById('dailyGoalInput').value = goal;
  document.getElementById('goalProgressFill').style.width = pct + '%';
  document.getElementById('goalProgressTrack').setAttribute('aria-valuenow', pct);
  document.getElementById('goalStatusText').textContent = minutesToday + ' / ' + goal + ' minutes today';
}

function handleSaveGoal() {
  const value = parseInt(document.getElementById('dailyGoalInput').value, 10);
  if (isNaN(value) || value <= 0) {
    showToast('Please enter a valid goal in minutes.', 'error');
    return;
  }
  state.settings.dailyGoal = value;
  saveData(STORAGE_KEYS.settings, state.settings);
  updateDailyGoalUI();
  showToast('Daily goal saved.', 'success');
}

/* ================= 16. SETTINGS ================= */

function applyTheme(theme) {
  document.body.setAttribute('data-theme', theme);
  document.querySelectorAll('.theme-btn').forEach(btn => {
    btn.classList.toggle('is-active', btn.getAttribute('data-theme') === theme);
  });
}

function renderSettingsPage() {
  document.getElementById('profileNameInput').value = state.settings.profileName || '';
  applyTheme(state.settings.theme || 'light');
}

function handleProfileFormSubmit(e) {
  e.preventDefault();
  const name = document.getElementById('profileNameInput').value.trim();
  state.settings.profileName = name || 'Student';
  saveData(STORAGE_KEYS.settings, state.settings);
  updateDashboard();
  showToast('Profile saved.', 'success');
}

function handleThemeChange(theme) {
  state.settings.theme = theme;
  saveData(STORAGE_KEYS.settings, state.settings);
  applyTheme(theme);
}

function exportData() {
  const exportPayload = {
    exportedAt: new Date().toISOString(),
    tasks: state.tasks,
    subjects: state.subjects,
    notes: state.notes,
    schedule: state.schedule,
    settings: state.settings,
    streak: state.streak,
    pomodoroSettings: state.pomodoro
  };
  const blob = new Blob([JSON.stringify(exportPayload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'smart-study-planner-backup-' + todayISODate() + '.json';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  showToast('Data exported successfully.', 'success');
}

function clearAllData() {
  confirmAction('This will permanently delete all tasks, subjects, notes, schedule, and settings. This cannot be undone.', () => {
    Object.values(STORAGE_KEYS).forEach(key => localStorage.removeItem(key));
    state = {
      tasks: [], subjects: [], notes: [], schedule: [],
      settings: { theme: 'light', profileName: 'Student', dailyGoal: 120 },
      streak: { count: 0, lastStudyDate: null },
      pomodoro: { focusMinutes: 25, breakMinutes: 5, sessionsToday: 0, minutesToday: 0, lastActivityDate: null }
    };
    seedSampleDataIfFirstRun();
    loadAllData();
    resetTimer();
    applyTheme(state.settings.theme);
    renderAll();
    showToast('All data cleared.', 'success');
  });
}

/* ================= 17. RENDER ALL ================= */

function renderAll() {
  renderTasks();
  renderSubjects();
  renderSchedule();
  renderNotes();
  renderProgressPage();
  updateDashboard();
}

/* ================= 18. EVENT LISTENERS / INIT ================= */

document.addEventListener('DOMContentLoaded', () => {
  seedSampleDataIfFirstRun();
  loadAllData();

  // Theme must apply before first paint of content
  applyTheme(state.settings.theme || 'light');

  // Pomodoro runtime init from saved settings
  resetTimerToMode('focus');

  renderAll();

  // ---- Navigation ----
  document.querySelectorAll('.nav-item').forEach(btn => {
    btn.addEventListener('click', () => switchPage(btn.getAttribute('data-page')));
  });
  document.getElementById('hamburgerBtn').addEventListener('click', openSidebarMobile);
  document.getElementById('sidebarOverlay').addEventListener('click', closeSidebarMobile);

  // ---- Task modal triggers ----
  document.getElementById('dashAddTaskBtn').addEventListener('click', openTaskModalForAdd);
  document.getElementById('tasksAddTaskBtn').addEventListener('click', openTaskModalForAdd);
  document.getElementById('taskForm').addEventListener('submit', handleTaskFormSubmit);

  // ---- Tasks page controls ----
  document.querySelectorAll('.tab').forEach(tab => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.tab').forEach(t => { t.classList.remove('is-active'); t.setAttribute('aria-selected', 'false'); });
      tab.classList.add('is-active');
      tab.setAttribute('aria-selected', 'true');
      currentTab = tab.getAttribute('data-tab');
      renderTasks();
    });
  });
  document.querySelectorAll('.chip').forEach(chip => {
    chip.addEventListener('click', () => {
      document.querySelectorAll('.chip').forEach(c => c.classList.remove('is-active'));
      chip.classList.add('is-active');
      currentFilter = chip.getAttribute('data-filter');
      renderTasks();
    });
  });
  document.getElementById('taskSearchInput').addEventListener('input', (e) => {
    currentSearch = e.target.value.trim();
    renderTasks();
  });

  // ---- Subjects ----
  document.getElementById('addSubjectBtn').addEventListener('click', openSubjectModalForAdd);
  document.getElementById('subjectForm').addEventListener('submit', handleSubjectFormSubmit);

  // ---- Schedule ----
  document.getElementById('addScheduleBtn').addEventListener('click', () => {
    if (state.subjects.length === 0) {
      showToast('Add a subject first before scheduling a session.', 'error');
      switchPage('subjects');
      return;
    }
    document.getElementById('scheduleForm').reset();
    document.getElementById('scheduleFormError').textContent = '';
    populateSubjectSelect(document.getElementById('scheduleSubjectInput'));
    document.getElementById('scheduleDateInput').value = todayISODate();
    openModal('scheduleModalOverlay');
  });
  document.getElementById('scheduleForm').addEventListener('submit', handleScheduleFormSubmit);

  // ---- Notes ----
  document.getElementById('addNoteBtn').addEventListener('click', openNoteModalForAdd);
  document.getElementById('noteForm').addEventListener('submit', handleNoteFormSubmit);
  document.getElementById('noteSearchInput').addEventListener('input', (e) => {
    currentNoteSearch = e.target.value.trim();
    renderNotes();
  });

  // ---- Pomodoro ----
  document.getElementById('timerStartBtn').addEventListener('click', startTimer);
  document.getElementById('timerPauseBtn').addEventListener('click', pauseTimer);
  document.getElementById('timerResetBtn').addEventListener('click', resetTimer);
  document.getElementById('focusDurationInput').value = state.pomodoro.focusMinutes;
  document.getElementById('breakDurationInput').value = state.pomodoro.breakMinutes;
  document.getElementById('pomodoroSettingsForm').addEventListener('submit', handlePomodoroSettingsSubmit);

  // ---- Daily goal ----
  document.getElementById('saveGoalBtn').addEventListener('click', handleSaveGoal);

  // ---- Settings ----
  document.getElementById('profileForm').addEventListener('submit', handleProfileFormSubmit);
  document.querySelectorAll('.theme-btn').forEach(btn => {
    btn.addEventListener('click', () => handleThemeChange(btn.getAttribute('data-theme')));
  });
  document.getElementById('exportDataBtn').addEventListener('click', exportData);
  document.getElementById('clearDataBtn').addEventListener('click', clearAllData);

  // Ask notification permission proactively but silently (no toast spam if denied)
  if (typeof Notification !== 'undefined' && Notification.permission === 'default') {
    // Permission will be requested lazily on first Pomodoro completion instead of on load,
    // to avoid surprising the user immediately.
  }
});