const form = document.getElementById("todo-form");
const input = document.getElementById("task-input");
const list = document.getElementById("todo-list");
const errorMsg = document.getElementById("error-msg");


document.addEventListener("DOMContentLoaded", loadTasks);

form.addEventListener("submit", function(e) {
  e.preventDefault();

  const task = input.value.trim();

  if (task === "") {
    showError("⚠️ Please enter a task!");
    return;
  }

  const validPattern = /^[A-Za-z ]+$/;
  if (!validPattern.test(task)) {
    showError("⚠️ Only letters allowed!");
    return;
  }

  if (task.length < 3) {
    showError("⚠️ Minimum 3 characters required!");
    return;
  }

  if (!isMeaningfulWord(task)) {
    showError("⚠️ Enter a meaningful task (e.g., 'Buy milk')");
    return;
  }

  if (isDuplicate(task)) {
    showError("⚠️ Task already exists!");
    return;
  }

  clearError();
  addTask(task);
  saveTask(task);
  input.value = "";
});

function addTask(taskText, completed = false) {
  const li = document.createElement("li");

  if (completed) li.classList.add("completed");

  li.innerHTML = `
    <span class="task-text">${taskText}</span>
    <div class="actions">
      <i class="fa fa-check check"></i>
      <i class="fa fa-trash delete"></i>
    </div>
  `;

  // Highlight selected task
  li.addEventListener("click", () => {
    document.querySelectorAll("#todo-list li").forEach(item => {
      item.classList.remove("todo-active");
    });

    li.classList.add("todo-active");
  });

  // Complete task
  li.querySelector(".check").addEventListener("click", (e) => {
    e.stopPropagation(); // prevents selection click
    li.classList.toggle("completed");
    updateStorage();
  });

  // Delete task
  li.querySelector(".delete").addEventListener("click", (e) => {
    e.stopPropagation(); // prevents selection click
    li.remove();
    updateStorage();
    toggleEmptyState();
  });

  list.appendChild(li);
  toggleEmptyState();
}

function saveTask(task) {
  let tasks = JSON.parse(localStorage.getItem("tasks")) || [];
  tasks.push({ text: task, completed: false });
  localStorage.setItem("tasks", JSON.stringify(tasks));
}

function loadTasks() {
  let tasks = JSON.parse(localStorage.getItem("tasks")) || [];
  tasks.forEach(t => addTask(t.text, t.completed));
}

function updateStorage() {
  let tasks = [];
  document.querySelectorAll("li").forEach(li => {
    tasks.push({
      text: li.querySelector(".task-text").innerText,
      completed: li.classList.contains("completed")
    });
  });
  localStorage.setItem("tasks", JSON.stringify(tasks));
}

function isDuplicate(task) {
  let tasks = JSON.parse(localStorage.getItem("tasks")) || [];
  return tasks.some(t => t.text.toLowerCase() === task.toLowerCase());
}

function isMeaningfulWord(text) {
  const words = text.toLowerCase().split(" ");
  const randomPattern = /^[bcdfghjklmnpqrstvwxyz]{4,}$/;

  for (let word of words) {
    if (randomPattern.test(word)) {
      return false;
    }
  }
  return true;
}

function showError(message) {
  errorMsg.innerText = message;
  document.querySelector(".input-box").classList.add("input-error");
  input.classList.add("shake");

  setTimeout(() => input.classList.remove("shake"), 300);
}

function clearError() {
  errorMsg.innerText = "";
  document.querySelector(".input-box").classList.remove("input-error");
}

input.addEventListener("input", () => {
  if (input.value.trim().length >= 3) {
    clearError();
  }
});