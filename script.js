// --- STATE MANAGEMENT ---
let tasks = JSON.parse(localStorage.getItem("tasks")) || [];

// DOM Elements
const input = document.getElementById("taskInput");
const projectSelect = document.getElementById("projectSelect");
const prioritySelect = document.getElementById("prioritySelect");
const dueDate = document.getElementById("dueDate");

// Set default date kepada hari ini secara automatik
dueDate.value = new Date().toISOString().split("T")[0];

// Save tasks ke LocalStorage
function saveTasks(){
  localStorage.setItem("tasks", JSON.stringify(tasks));
}

// --- UTILITY: UPDATE TASK COUNTERS ---
function updateCounters(tasksToCount = tasks) {
  const todoCount = tasksToCount.filter(t => t.status === "todo").length;
  const progressCount = tasksToCount.filter(t => t.status === "progress").length;
  const doneCount = tasksToCount.filter(t => t.status === "done").length;

  document.getElementById("todo-count").textContent = `(${todoCount})`;
  document.getElementById("progress-count").textContent = `(${progressCount})`;
  document.getElementById("done-count").textContent = `(${doneCount})`;
}

// --- RENDER ENGINE ---
function renderTasks(tasksToRender = tasks){
  const todoContainer = document.querySelector("#todo .taskContainer");
  const progressContainer = document.querySelector("#progress .taskContainer");
  const doneContainer = document.querySelector("#done .taskContainer");

  // Clear columns sebelum diisi baru
  todoContainer.innerHTML = "";
  progressContainer.innerHTML = "";
  doneContainer.innerHTML = "";

  tasksToRender.forEach((task) => {
    const card = createTaskCard(task);

    if(task.status === "todo") todoContainer.appendChild(card);
    else if(task.status === "progress") progressContainer.appendChild(card);
    else doneContainer.appendChild(card);
  });

  // Kemas kini nombor kaunter mengikut view terkini
  updateCounters(tasksToRender);
  initDragAndDrop();
}

// --- COMPONENT: CREATE TASK CARD ---
function createTaskCard(task) {
  const card = document.createElement("div");
  card.className = "taskCard";
  card.setAttribute("draggable", "true");
  card.setAttribute("data-id", task.id);

  // Set kelas warna priority
  if(task.priority === "High") card.classList.add("priorityHigh");
  if(task.priority === "Medium") card.classList.add("priorityMedium");
  if(task.priority === "Low") card.classList.add("priorityLow");

  // Tajuk Tugasan
  const title = document.createElement("div");
  title.className = "taskTitle";
  title.textContent = task.text;

  // Metadata Tugasan
  const meta = document.createElement("div");
  meta.className = "taskMeta";

  const project = document.createElement("span");
  project.textContent = "📁 " + task.project;

  const date = document.createElement("span");
  date.textContent = "📅 " + (task.date || "No date");

  meta.appendChild(project);
  meta.appendChild(date);

  // Butang Aksi (Action Buttons)
  const actions = document.createElement("div");
  actions.className = "cardActions";

  const moveBtn = document.createElement("button");
  if(task.status === "todo") moveBtn.textContent = "🚀 Start";
  else if(task.status === "progress") moveBtn.textContent = "✅ Finish";
  else moveBtn.textContent = "🔄 Reset";

  moveBtn.onclick = () => {
    if(task.status === "todo") task.status = "progress";
    else if(task.status === "progress") task.status = "done";
    else task.status = "todo";

    saveTasks();
    renderTasks();
  };

  const delBtn = document.createElement("button");
  delBtn.textContent = "Delete";
  delBtn.className = "btn-delete";
  delBtn.onclick = () => {
    tasks = tasks.filter(t => t.id !== task.id);
    saveTasks();
    renderTasks();
  };

  actions.appendChild(moveBtn);
  actions.appendChild(delBtn);

  card.appendChild(title);
  card.appendChild(meta);
  card.appendChild(actions);

  return card;
}

// --- DRAG AND DROP HANDLERS ---
function initDragAndDrop() {
  const cards = document.querySelectorAll('.taskCard');
  const containers = document.querySelectorAll('.taskContainer');

  cards.forEach(card => {
    card.addEventListener('dragstart', () => {
      card.classList.add('dragging');
    });

    card.addEventListener('dragend', () => {
      card.classList.remove('dragging');
    });
  });

  containers.forEach(container => {
    const columnId = container.parentElement.id; 

    container.addEventListener('dragover', (e) => {
      e.preventDefault();
      container.classList.add('drag-over');
    });

    container.addEventListener('dragleave', () => {
      container.classList.remove('drag-over');
    });

    container.addEventListener('drop', (e) => {
      e.preventDefault();
      container.classList.remove('drag-over');
      
      const draggingCard = document.querySelector('.taskCard.dragging');
      if (draggingCard) {
        const taskId = draggingCard.getAttribute('data-id');
        const targetTask = tasks.find(t => t.id == taskId);
        
        if (targetTask) {
          targetTask.status = columnId;
          saveTasks();
          renderTasks(); 
        }
      }
    });
  });
}

// --- EVENT LISTENERS ---
input.addEventListener("keypress", function(e){
  if(e.key === "Enter" && input.value.trim() !== ""){
    tasks.push({
      id: Date.now(), 
      text: input.value,
      project: projectSelect.value,
      priority: prioritySelect.value,
      date: dueDate.value,
      status: "todo"
    });
    input.value = "";
    saveTasks();
    renderTasks();
  }
});

// Smart Filter Views
function showAll(){
  renderTasks(tasks);
}

function showToday(){
  const today = new Date().toISOString().split("T")[0];
  const todayTasks = tasks.filter(task => task.date === today);
  renderTasks(todayTasks);
}

function filterProject(){
  const selected = document.getElementById("projectFilter").value;
  if(selected === "All") {
    renderTasks(tasks);
  } else {
    const filtered = tasks.filter(task => task.project === selected);
    renderTasks(filtered);
  }
}

// --- PERSISTENT DARK MODE ---
const darkModeBtn = document.getElementById("darkModeToggle");

if (localStorage.getItem("theme") === "dark") {
  document.body.classList.add("dark-mode");
  darkModeBtn.textContent = "☀️ Light";
}

darkModeBtn.addEventListener("click", () => {
  document.body.classList.toggle("dark-mode");
  const isDark = document.body.classList.contains("dark-mode");
  
  localStorage.setItem("theme", isDark ? "dark" : "light");
  darkModeBtn.textContent = isDark ? "☀️ Light" : "🌙 Mode";
});

// --- POMODORO TIMER ---
const pomodoroDisplay = document.getElementById("pomodoroTimer");
const startPomodoroBtn = document.getElementById("startPomodoro");

let pomodoroInterval;
let pomodoroTime;
let onBreak = false;

function updatePomodoroDisplay(){
  const minutes = Math.floor(pomodoroTime / 60).toString().padStart(2, '0');
  const seconds = (pomodoroTime % 60).toString().padStart(2, '0');
  pomodoroDisplay.textContent = `${minutes}:${seconds}`;
}

startPomodoroBtn.addEventListener("click", () => {
  clearInterval(pomodoroInterval);
  pomodoroTime = 60 * 60; // 1 Jam Focus
  onBreak = false;
  updatePomodoroDisplay();

  pomodoroInterval = setInterval(function tick(){
    pomodoroTime--;
    updatePomodoroDisplay();

    if(pomodoroTime <= 0){
      clearInterval(pomodoroInterval);

      if(!onBreak){
        alert("⏰ Focus session finished! Time for a 15-minute break.");
        pomodoroTime = 15 * 60; // 15 Minit Rehat
        onBreak = true;
        updatePomodoroDisplay();
        pomodoroInterval = setInterval(tick, 1000);
      } else {
        alert("✅ Break finished! Back to work.");
        pomodoroTime = 60 * 60;
        onBreak = false;
        updatePomodoroDisplay();
      }
    }
  }, 1000);
});

// Jalankan paparan utama semasa pertama kali dibuka
renderTasks();