// Key used to store tasks in the browser's localStorage
const STORAGE_KEY = "taskListApp.tasks";

// Select the HTML elements we need to work with
const taskForm = document.getElementById("task-form");
const taskInput = document.getElementById("task-input");
const taskList = document.getElementById("task-list");
const taskCount = document.getElementById("task-count");
const emptyState = document.getElementById("empty-state");
const statusMessage = document.getElementById("status-message");

// Holds the timer ID so repeated messages don't hide early
let messageTimerId = null;

// Load saved tasks from localStorage (returns an empty array if none exist)
function loadTasks() {
  const savedData = localStorage.getItem(STORAGE_KEY);
  if (!savedData) {
    return [];
  }

  try {
    const parsed = JSON.parse(savedData);
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    return [];
  }
}

// Save the current tasks array to localStorage as a JSON string
function saveTasks(tasks) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

// Show a temporary feedback message ("success", "deleted", or "error")
function showMessage(text, type) {
  statusMessage.textContent = text;
  statusMessage.className = `status-message ${type}`;
  statusMessage.hidden = false;

  // Clear any previous timer before starting a new one
  if (messageTimerId) {
    clearTimeout(messageTimerId);
  }

  messageTimerId = setTimeout(() => {
    statusMessage.hidden = true;
    statusMessage.textContent = "";
    statusMessage.className = "status-message";
  }, 3000);
}

// Render all tasks on the page and update the task counter
function renderTasks() {
  const tasks = loadTasks();

  // Clear the current list before re-drawing
  taskList.innerHTML = "";

  // Show or hide the empty-state message
  emptyState.hidden = tasks.length > 0;

  // Update the task count label (e.g., "1 task" or "3 tasks")
  const label = tasks.length === 1 ? "task" : "tasks";
  taskCount.textContent = `${tasks.length} ${label}`;

  // Create a list item and Delete button for each task
  tasks.forEach((task) => {
    const listItem = document.createElement("li");
    listItem.className = "task-item";

    const textSpan = document.createElement("span");
    textSpan.className = "task-text";
    textSpan.textContent = task.text;

    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.className = "delete-btn";
    deleteButton.textContent = "Delete";
    deleteButton.setAttribute("aria-label", `Delete task: ${task.text}`);

    // Delete this specific task when its Delete button is clicked
    deleteButton.addEventListener("click", () => {
      deleteTask(task.id);
    });

    listItem.appendChild(textSpan);
    listItem.appendChild(deleteButton);
    taskList.appendChild(listItem);
  });
}

// Add a new task when the form is submitted
function handleAddTask(event) {
  event.preventDefault();

  // Remove extra spaces from the beginning and end
  const taskText = taskInput.value.trim();

  // Prevent empty tasks from being added
  if (taskText === "") {
    showMessage("Please enter a task before adding.", "error");
    taskInput.focus();
    return;
  }

  // Create a new task object with a unique ID
  const newTask = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    text: taskText,
  };

  // Load existing tasks, add the new one, and save back to localStorage
  const tasks = loadTasks();
  tasks.push(newTask);
  saveTasks(tasks);

  // Clear the input field and re-render the list
  taskInput.value = "";
  taskInput.focus();
  renderTasks();

  // Show confirmation message
  showMessage("Task added!", "success");
}

// Delete a task by its unique ID
function deleteTask(taskId) {
  const tasks = loadTasks();
  const updatedTasks = tasks.filter((task) => task.id !== taskId);

  saveTasks(updatedTasks);
  renderTasks();

  // Show confirmation message
  showMessage("Task deleted!", "deleted");
}

// Listen for form submission (clicking "Add Task" or pressing Enter)
taskForm.addEventListener("submit", handleAddTask);

// Display any previously saved tasks when the page finishes loading
document.addEventListener("DOMContentLoaded", renderTasks);
