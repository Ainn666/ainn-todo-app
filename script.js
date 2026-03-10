let tasks = JSON.parse(localStorage.getItem("tasks")) || [];

const input = document.getElementById("taskInput");
const list = document.getElementById("taskList");

function saveTasks(){
  localStorage.setItem("tasks", JSON.stringify(tasks));
}

function renderTasks(){

  list.innerHTML = "";

  tasks.forEach((task, index) => {

    const li = document.createElement("li");

    if(task.completed){
      li.classList.add("completed");
    }

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = task.completed;

    checkbox.onchange = () => {
      tasks[index].completed = checkbox.checked;
      saveTasks();
      renderTasks();
    };

    const span = document.createElement("span");
    span.textContent = task.text;

    const delBtn = document.createElement("button");
    delBtn.textContent = "Delete";

    delBtn.onclick = () => {
      tasks.splice(index,1);
      saveTasks();
      renderTasks();
    };

    li.appendChild(checkbox);
    li.appendChild(span);
    li.appendChild(delBtn);

    list.appendChild(li);
  });
}

input.addEventListener("keypress", function(e){

  if(e.key === "Enter" && input.value !== ""){

    tasks.push({
      text: input.value,
      completed:false
    });

    input.value = "";

    saveTasks();
    renderTasks();
  }

});

renderTasks();