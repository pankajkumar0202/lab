// ==============================
// TAB SWITCHING
// ==============================
const tabButtons = document.querySelectorAll('.tab-btn');
const tabContents = document.querySelectorAll('.tab-content');

tabButtons.forEach(btn => {
  btn.addEventListener('click', () => {
    tabButtons.forEach(b => b.classList.remove('active'));
    tabContents.forEach(c => c.classList.remove('active'));

    btn.classList.add('active');
    document.getElementById(btn.dataset.tab).classList.add('active');
  });
});

// ==============================
// POMODORO TIMER
// ==============================
const timerDisplay = document.getElementById('timerDisplay');
const timerLabel = document.getElementById('timerLabel');
const startBtn = document.getElementById('startBtn');
const pauseBtn = document.getElementById('pauseBtn');
const resetBtn = document.getElementById('resetBtn');
const focusMinutesInput = document.getElementById('focusMinutes');
const breakMinutesInput = document.getElementById('breakMinutes');

let timerInterval = null;
let isBreak = false;
let secondsLeft = getFocusSeconds();
let isRunning = false;

function getFocusSeconds() {
  const val = parseInt(focusMinutesInput.value, 10);
  return (isNaN(val) || val <= 0 ? 25 : val) * 60;
}

function getBreakSeconds() {
  const val = parseInt(breakMinutesInput.value, 10);
  return (isNaN(val) || val <= 0 ? 5 : val) * 60;
}

function formatTime(totalSeconds) {
  const m = Math.floor(totalSeconds / 60).toString().padStart(2, '0');
  const s = (totalSeconds % 60).toString().padStart(2, '0');
  return `${m}:${s}`;
}

function updateDisplay() {
  timerDisplay.textContent = formatTime(secondsLeft);
  timerLabel.textContent = isBreak ? 'Break Time' : 'Focus Session';
}

function tick() {
  if (secondsLeft > 0) {
    secondsLeft--;
    updateDisplay();
  } else {
    // Switch between focus and break automatically
    isBreak = !isBreak;
    secondsLeft = isBreak ? getBreakSeconds() : getFocusSeconds();
    updateDisplay();
  }
}

startBtn.addEventListener('click', () => {
  if (isRunning) return;
  isRunning = true;
  timerInterval = setInterval(tick, 1000);
});

pauseBtn.addEventListener('click', () => {
  isRunning = false;
  clearInterval(timerInterval);
});

resetBtn.addEventListener('click', () => {
  isRunning = false;
  clearInterval(timerInterval);
  isBreak = false;
  secondsLeft = getFocusSeconds();
  updateDisplay();
});

// If user changes the focus minutes while timer is stopped and not mid-break, reflect it
focusMinutesInput.addEventListener('change', () => {
  if (!isRunning && !isBreak) {
    secondsLeft = getFocusSeconds();
    updateDisplay();
  }
});

updateDisplay();

// ==============================
// QUICK NOTES (chrome.storage.local)
// ==============================
const noteInput = document.getElementById('noteInput');
const addNoteBtn = document.getElementById('addNoteBtn');
const notesList = document.getElementById('notesList');

function loadNotes() {
  chrome.storage.local.get(['notes'], (result) => {
    const notes = result.notes || [];
    renderNotes(notes);
  });
}

function renderNotes(notes) {
  notesList.innerHTML = '';

  if (notes.length === 0) {
    notesList.innerHTML = '<li class="empty-state">No notes yet. Add one above!</li>';
    return;
  }

  notes.forEach((note, index) => {
    const li = document.createElement('li');
    li.className = 'list-item';
    li.innerHTML = `
      <p>${escapeHtml(note)}</p>
      <button class="delete-btn" data-index="${index}" title="Delete note">🗑</button>
    `;
    notesList.appendChild(li);
  });

  // Attach delete handlers
  notesList.querySelectorAll('.delete-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const idx = parseInt(e.currentTarget.dataset.index, 10);
      deleteNote(idx);
    });
  });
}

function addNote() {
  const text = noteInput.value.trim();
  if (!text) return;

  chrome.storage.local.get(['notes'], (result) => {
    const notes = result.notes || [];
    notes.unshift(text); // newest note at top
    chrome.storage.local.set({ notes }, () => {
      noteInput.value = '';
      renderNotes(notes);
    });
  });
}

function deleteNote(index) {
  chrome.storage.local.get(['notes'], (result) => {
    const notes = result.notes || [];
    notes.splice(index, 1);
    chrome.storage.local.set({ notes }, () => {
      renderNotes(notes);
    });
  });
}

addNoteBtn.addEventListener('click', addNote);
noteInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
    addNote();
  }
});

loadNotes();

// ==============================
// DAILY TASK MANAGER (chrome.storage.local)
// ==============================
const taskInput = document.getElementById('taskInput');
const addTaskBtn = document.getElementById('addTaskBtn');
const tasksList = document.getElementById('tasksList');

function loadTasks() {
  chrome.storage.local.get(['tasks'], (result) => {
    const tasks = result.tasks || [];
    renderTasks(tasks);
  });
}

function renderTasks(tasks) {
  tasksList.innerHTML = '';

  if (tasks.length === 0) {
    tasksList.innerHTML = '<li class="empty-state">No tasks yet. Add one above!</li>';
    return;
  }

  tasks.forEach((task, index) => {
    const li = document.createElement('li');
    li.className = 'list-item task-item' + (task.completed ? ' completed' : '');
    li.innerHTML = `
      <input type="checkbox" data-index="${index}" ${task.completed ? 'checked' : ''} />
      <span class="task-text">${escapeHtml(task.text)}</span>
      <button class="delete-btn" data-index="${index}" title="Delete task">🗑</button>
    `;
    tasksList.appendChild(li);
  });

  // Checkbox toggle handlers
  tasksList.querySelectorAll('input[type="checkbox"]').forEach(cb => {
    cb.addEventListener('change', (e) => {
      const idx = parseInt(e.currentTarget.dataset.index, 10);
      toggleTask(idx);
    });
  });

  // Delete handlers
  tasksList.querySelectorAll('.delete-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const idx = parseInt(e.currentTarget.dataset.index, 10);
      deleteTask(idx);
    });
  });
}

function addTask() {
  const text = taskInput.value.trim();
  if (!text) return;

  chrome.storage.local.get(['tasks'], (result) => {
    const tasks = result.tasks || [];
    tasks.push({ text, completed: false });
    chrome.storage.local.set({ tasks }, () => {
      taskInput.value = '';
      renderTasks(tasks);
    });
  });
}

function toggleTask(index) {
  chrome.storage.local.get(['tasks'], (result) => {
    const tasks = result.tasks || [];
    if (tasks[index]) {
      tasks[index].completed = !tasks[index].completed;
      chrome.storage.local.set({ tasks }, () => {
        renderTasks(tasks);
      });
    }
  });
}

function deleteTask(index) {
  chrome.storage.local.get(['tasks'], (result) => {
    const tasks = result.tasks || [];
    tasks.splice(index, 1);
    chrome.storage.local.set({ tasks }, () => {
      renderTasks(tasks);
    });
  });
}

addTaskBtn.addEventListener('click', addTask);
taskInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') {
    addTask();
  }
});

loadTasks();

// ==============================
// UTILITY: Escape HTML to prevent injection issues
// ==============================
function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}