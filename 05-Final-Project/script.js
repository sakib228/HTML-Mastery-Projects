// Names used to save data in Local Storage
const TASKS_KEY = "dashboardTasks";
const STUDY_KEY = "dashboardStudy";
const CATEGORIES = ["Programming", "University Study", "Personal Learning", "Other"];

// ===== Elements =====
const taskForm = document.querySelector("#taskForm");
const taskTitle = document.querySelector("#taskTitle");
const taskCategory = document.querySelector("#taskCategory");
const taskList = document.querySelector("#taskList");
const emptyState = document.querySelector("#emptyState");
const goalForm = document.querySelector("#goalForm");
const goalInput = document.querySelector("#goalInput");
const studyForm = document.querySelector("#studyForm");
const studyInput = document.querySelector("#studyInput");
const messageBox = document.querySelector("#message");
const filterButtons = document.querySelectorAll(".filter-btn");

// ===== Data =====
let tasks = loadData(TASKS_KEY, []);                   // array of task objects
let study = loadData(STUDY_KEY, { goal: 0, minutes: 0, date: "" });
let currentFilter = "all";
let messageTimer;

// ===== Local Storage =====
function loadData(key, defaultValue) {
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    return saved || defaultValue;
  } catch (error) {
    return defaultValue; // storage blocked or data damaged
  }
}

function saveData(key, data) {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (error) {
    showMessage("Could not save. Your browser may be blocking storage.", true);
  }
}

// ===== Helpers =====
function showMessage(text, isError) {
  messageBox.textContent = text;
  messageBox.classList.toggle("error", Boolean(isError));
  clearTimeout(messageTimer);
  messageTimer = setTimeout(function () {
    messageBox.textContent = "";
  }, 3500);
}

function getPercent(part, total) {
  if (total === 0) return 0;
  return Math.min(100, Math.round((part / total) * 100));
}

function showDate() {
  document.querySelector("#currentDate").textContent = new Date().toLocaleDateString("en-GB", {
    weekday: "long", day: "numeric", month: "long", year: "numeric"
  });
}

// Study time starts again from 0 on a new day (the goal is kept)
function checkNewDay() {
  const today = new Date().toDateString();
  if (study.date !== today) {
    study.date = today;
    study.minutes = 0;
    saveData(STUDY_KEY, study);
  }
}

// ===== Task actions =====
function addTask(title, category) {
  tasks.push({ id: Date.now(), title: title, category: category, completed: false });
  updateTasks();
  showMessage("Task added.");
}

function toggleTask(id) {
  tasks = tasks.map(function (task) {
    return task.id === id ? { ...task, completed: !task.completed } : task;
  });
  updateTasks();
}

function deleteTask(id) {
  if (!confirm("Delete this task?")) return;

  tasks = tasks.filter(function (task) {
    return task.id !== id;
  });
  updateTasks();
  showMessage("Task deleted.");
}

// Save and redraw after any change
function updateTasks() {
  saveData(TASKS_KEY, tasks);
  renderTasks();
  renderSummary();
  renderCategories();
}

// ===== Drawing the page =====
function getFilteredTasks() {
  if (currentFilter === "completed") return tasks.filter(task => task.completed);
  if (currentFilter === "pending") return tasks.filter(task => !task.completed);
  return tasks;
}

// textContent is used so typed text is never treated as HTML
function createTaskItem(task) {
  const item = document.createElement("li");
  item.className = task.completed ? "task completed" : "task";

  const checkbox = document.createElement("input");
  checkbox.type = "checkbox";
  checkbox.id = "task-" + task.id;
  checkbox.checked = task.completed;
  checkbox.addEventListener("change", function () {
    toggleTask(task.id);
    const newBox = document.querySelector("#task-" + task.id);
    if (newBox) newBox.focus(); // keep keyboard users in place
  });

  const info = document.createElement("label");
  info.className = "task-info";
  info.htmlFor = checkbox.id;

  const title = document.createElement("span");
  title.className = "task-title";
  title.textContent = task.title;

  const category = document.createElement("span");
  category.className = "task-category";
  category.textContent = task.category;

  const deleteButton = document.createElement("button");
  deleteButton.type = "button";
  deleteButton.className = "delete-btn";
  deleteButton.textContent = "Delete";
  deleteButton.setAttribute("aria-label", "Delete task: " + task.title);
  deleteButton.addEventListener("click", function () {
    deleteTask(task.id);
  });

  info.append(title, category);
  item.append(checkbox, info, deleteButton);
  return item;
}

function renderTasks() {
  const visibleTasks = getFilteredTasks();
  taskList.innerHTML = "";

  visibleTasks.forEach(function (task) {
    taskList.append(createTaskItem(task));
  });

  // Empty state
  if (tasks.length === 0) {
    emptyState.textContent = "No tasks yet. Add your first task above.";
  } else if (visibleTasks.length === 0) {
    emptyState.textContent = "No " + currentFilter + " tasks.";
  } else {
    emptyState.textContent = "";
  }
}

function renderSummary() {
  const completed = tasks.filter(task => task.completed).length;

  document.querySelector("#totalCount").textContent = tasks.length;
  document.querySelector("#completedCount").textContent = completed;
  document.querySelector("#pendingCount").textContent = tasks.length - completed;
  document.querySelector("#completionPercent").textContent = getPercent(completed, tasks.length) + "%";
}

function renderCategories() {
  const list = document.querySelector("#categoryList");
  list.innerHTML = "";

  CATEGORIES.forEach(function (name) {
    const inCategory = tasks.filter(task => task.category === name);
    const done = inCategory.filter(task => task.completed).length;

    const item = document.createElement("li");
    const label = document.createElement("span");
    const count = document.createElement("span");
    label.textContent = name;
    count.textContent = done + " / " + inCategory.length + " done";
    item.append(label, count);
    list.append(item);
  });
}

function renderProgress() {
  const percent = getPercent(study.minutes, study.goal);

  document.querySelector("#goalText").textContent = study.goal
    ? "Studied " + study.minutes + " of " + study.goal + " minutes today."
    : "Set a goal to start tracking. Studied today: " + study.minutes + " minutes.";
  document.querySelector("#goalProgress").value = percent;
  document.querySelector("#goalPercent").textContent = percent + "%";
}

// Returns the number if it is a whole number from 1 to 1440, otherwise 0
function readMinutes(input) {
  const minutes = Number(input.value);
  return Number.isInteger(minutes) && minutes >= 1 && minutes <= 1440 ? minutes : 0;
}

// ===== Event listeners =====
taskForm.addEventListener("submit", function (event) {
  event.preventDefault();
  const title = taskTitle.value.trim();

  if (title.length < 3) {
    showMessage("Task title needs at least 3 characters.", true);
    taskTitle.focus();
    return;
  }

  // Show "All" so the new task is always visible
  setFilter("all");
  addTask(title, taskCategory.value);
  taskForm.reset();
  taskTitle.focus();
});

function setFilter(filter) {
  currentFilter = filter;
  filterButtons.forEach(function (button) {
    const isActive = button.dataset.filter === filter;
    button.classList.toggle("active", isActive);
    button.setAttribute("aria-pressed", isActive);
  });
  renderTasks();
}

filterButtons.forEach(function (button) {
  button.addEventListener("click", function () {
    setFilter(button.dataset.filter);
  });
});

goalForm.addEventListener("submit", function (event) {
  event.preventDefault();
  const minutes = readMinutes(goalInput);
  if (!minutes) return showMessage("Enter a goal from 1 to 1440 minutes.", true);

  checkNewDay();
  study.goal = minutes;
  saveData(STUDY_KEY, study);
  renderProgress();
  goalForm.reset();
  showMessage("Daily goal saved.");
});

studyForm.addEventListener("submit", function (event) {
  event.preventDefault();
  const minutes = readMinutes(studyInput);
  if (!minutes) return showMessage("Enter study time from 1 to 1440 minutes.", true);

  checkNewDay();
  study.minutes = Math.min(1440, study.minutes + minutes); // a day has 1440 minutes
  saveData(STUDY_KEY, study);
  renderProgress();
  studyForm.reset();
  showMessage(study.goal && study.minutes >= study.goal ? "Great! You reached today's goal." : "Study time added.");
});

document.querySelector("#resetStudyBtn").addEventListener("click", function () {
  if (!confirm("Reset today's study time to 0?")) return;
  study.minutes = 0;
  saveData(STUDY_KEY, study);
  renderProgress();
});

// ===== Start the app =====
showDate();
checkNewDay();
renderTasks();
renderSummary();
renderCategories();
renderProgress();
