// Load tasks from localStorage
let tasks = JSON.parse(localStorage.getItem("tasks")) || [];

// DOM Elements
const input = document.getElementById("taskInput");
const projectSelect = document.getElementById("projectSelect");
const prioritySelect = document.getElementById("prioritySelect");
const dueDate = document.getElementById("dueDate");

// Save tasks
function saveTasks(){
  localStorage.setItem("tasks", JSON.stringify(tasks));
}

// Render tasks in Kanban columns
function renderTasks(){
  const todoContainer = document.querySelector("#todo .taskContainer");
  const progressContainer = document.querySelector("#progress .taskContainer");
  const doneContainer = document.querySelector("#done .taskContainer");

  // Clear columns
  todoContainer.innerHTML = "";
  progressContainer.innerHTML = "";
  doneContainer.innerHTML = "";

  tasks.forEach((task, index)=>{

    const card = document.createElement("div");
    card.className = "taskCard";

    // Priority border
    if(task.priority==="High") card.classList.add("priorityHigh");
    if(task.priority==="Medium") card.classList.add("priorityMedium");
    if(task.priority==="Low") card.classList.add("priorityLow");

    // Task text
    const title = document.createElement("span");
    title.textContent = task.text;

    // Project tag
    const project = document.createElement("span");
    project.textContent = "📁 "+task.project;

    // Due date
    const date = document.createElement("span");
    date.textContent = "📅 "+task.date;

    // Move button
    const moveBtn = document.createElement("button");
    if(task.status==="todo") moveBtn.textContent="Start";
    else if(task.status==="progress") moveBtn.textContent="Finish";
    else moveBtn.textContent="Reset";

    moveBtn.onclick = ()=>{
      if(task.status==="todo") task.status="progress";
      else if(task.status==="progress") task.status="done";
      else task.status="todo";

      saveTasks();
      renderTasks();
    };

    // Delete button
    const delBtn = document.createElement("button");
    delBtn.textContent="Delete";
    delBtn.style.marginLeft="5px";
    delBtn.onclick = ()=>{
      tasks.splice(index,1);
      saveTasks();
      renderTasks();
    };

    card.appendChild(title);
    card.appendChild(project);
    card.appendChild(date);
    card.appendChild(moveBtn);
    card.appendChild(delBtn);

    // Append card to the correct column
    if(task.status==="todo") todoContainer.appendChild(card);
    else if(task.status==="progress") progressContainer.appendChild(card);
    else doneContainer.appendChild(card);

  });
}

// Add task on Enter
input.addEventListener("keypress", function(e){
  if(e.key==="Enter" && input.value.trim()!==""){
    tasks.push({
      text: input.value,
      project: projectSelect.value,
      priority: prioritySelect.value,
      date: dueDate.value,
      status:"todo"
    });
    input.value="";
    saveTasks();
    renderTasks();
  }
});

// Initial render
renderTasks();

// Smart Views
function showAll(){
  // simply re-render all tasks in Kanban
  renderTasks();
}

function showToday(){
  const today = new Date().toISOString().split("T")[0];
  const todayTasks = tasks.filter(task => task.date === today);
  renderFilteredKanban(todayTasks);
}

// Filter by project
function filterProject(){
  const selected = document.getElementById("projectFilter").value;
  if(selected==="All") renderTasks();
  else{
    const filtered = tasks.filter(task => task.project===selected);
    renderFilteredKanban(filtered);
  }
}

// Helper: render filtered tasks in Kanban
function renderFilteredKanban(filteredTasks){
  const todoContainer = document.querySelector("#todo .taskContainer");
  const progressContainer = document.querySelector("#progress .taskContainer");
  const doneContainer = document.querySelector("#done .taskContainer");

  // Clear columns
  todoContainer.innerHTML="";
  progressContainer.innerHTML="";
  doneContainer.innerHTML="";

  filteredTasks.forEach((task,index)=>{
    const card = document.createElement("div");
    card.className="taskCard";

    if(task.priority==="High") card.classList.add("priorityHigh");
    if(task.priority==="Medium") card.classList.add("priorityMedium");
    if(task.priority==="Low") card.classList.add("priorityLow");

    const title = document.createElement("span");
    title.textContent = task.text;

    const project = document.createElement("span");
    project.textContent = "📁 "+task.project;

    const date = document.createElement("span");
    date.textContent = "📅 "+task.date;

    const moveBtn = document.createElement("button");
    if(task.status==="todo") moveBtn.textContent="Start";
    else if(task.status==="progress") moveBtn.textContent="Finish";
    else moveBtn.textContent="Reset";

    moveBtn.onclick = ()=>{
      if(task.status==="todo") task.status="progress";
      else if(task.status==="progress") task.status="done";
      else task.status="todo";

      saveTasks();
      renderTasks();
    };

    const delBtn = document.createElement("button");
    delBtn.textContent="Delete";
    delBtn.style.marginLeft="5px";
    delBtn.onclick = ()=>{
      tasks = tasks.filter(t => t!==task);
      saveTasks();
      renderTasks();
    };

    card.appendChild(title);
    card.appendChild(project);
    card.appendChild(date);
    card.appendChild(moveBtn);
    card.appendChild(delBtn);

    if(task.status==="todo") todoContainer.appendChild(card);
    else if(task.status==="progress") progressContainer.appendChild(card);
    else doneContainer.appendChild(card);
  });
}

// --- DARK MODE ---
const darkModeBtn = document.getElementById("darkModeToggle");

darkModeBtn.addEventListener("click", ()=>{
  document.body.classList.toggle("dark-mode");
});

// --- POMODORO TIMER (1 hour focus + 15 min break) ---
const pomodoroDisplay = document.getElementById("pomodoroTimer");
const startPomodoroBtn = document.getElementById("startPomodoro");

let pomodoroInterval;
let pomodoroTime; // don't set default yet
let onBreak = false;

function updatePomodoroDisplay(){
  const minutes = Math.floor(pomodoroTime/60).toString().padStart(2,'0');
  const seconds = (pomodoroTime%60).toString().padStart(2,'0');
  pomodoroDisplay.textContent = `${minutes}:${seconds}`;
}

startPomodoroBtn.addEventListener("click", ()=>{
  clearInterval(pomodoroInterval);
  pomodoroTime = 60*60; // 1 hour focus
  onBreak = false;
  updatePomodoroDisplay();

  pomodoroInterval = setInterval(function tick(){
    pomodoroTime--;
    updatePomodoroDisplay();

    if(pomodoroTime <= 0){
      clearInterval(pomodoroInterval);

      if(!onBreak){
        alert("⏰ Focus session finished! Time for a 15-minute break.");
        pomodoroTime = 15*60; // 15-minute break
        onBreak = true;
        updatePomodoroDisplay();
        pomodoroInterval = setInterval(tick,1000); // restart timer for break
      } else {
        alert("✅ Break finished! Back to work.");
        pomodoroTime = 60*60; // optional: auto reset for next session
        onBreak = false;
        updatePomodoroDisplay();
      }
    }
  },1000);
});