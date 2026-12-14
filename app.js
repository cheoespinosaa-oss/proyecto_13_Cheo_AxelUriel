
const form = document.getElementById("form");
const input = document.getElementById("input");
const listTasks = document.getElementById("list-tasks");
const template = document.getElementById("template-task").content;
const fragment = document.createDocumentFragment();
const formMsg = document.getElementById("form-msg");
const counter = document.getElementById("counter");

let tasks = {};
form.addEventListener("submit", (e) => {
  e.preventDefault();
  setTasks(e);
});

const setTasks = () => {
  if (input.value.trim() === "") {
    showMessage("Escribe una tarea antes de agregarla.");
    input.focus();
    return; 
  }
  showMessage("");

  const task = {
    id: Date.now(),            
    text: input.value.trim(),  
    state: false,              
  };

  tasks[task.id] = task;       
  form.reset();                
  input.focus();

  paintTasks();
};

document.addEventListener("DOMContentLoaded", () => {
  // Carga inicial
  if (localStorage.getItem("tasks")) {
    try {
      tasks = JSON.parse(localStorage.getItem("tasks")) || {};
    } catch (err) {
      tasks = {};
    }
  }
  paintTasks();
});

const paintTasks = () => {
  localStorage.setItem("tasks", JSON.stringify(tasks));
  listTasks.innerHTML = "";

  const values = Object.values(tasks);

  if (values.length === 0) {
    const empty = document.createElement("li");
    empty.className = "empty";
    empty.setAttribute("role", "status");
    empty.textContent = "No hay tareas registradas. ¡Agrega la primera!";
    fragment.appendChild(empty);
    listTasks.appendChild(fragment);
    updateCounter(0, 0);
    return;
  }

  let done = 0;
  values.forEach((task) => {
    // Clona la plantilla e inserta el texto en el párrafo (p)
    const clone = template.cloneNode(true);
    clone.querySelector("p").textContent = task.text;

    // Asigna dataset.id a las acciones
    clone.querySelectorAll("[data-action]").forEach((btn) => {
      btn.dataset.id = task.id;
    });

    /* 6) ESTADO COMPLETADO: cambia colores de fondo y botones visibles */
    const li = clone.querySelector(".task");
    if (task.state) {
      done++;
      li.classList.add("done");
      clone.querySelector(".check").hidden = true;
    } else {
      clone.querySelector(".undo").hidden = true;
    }

    fragment.appendChild(clone);
  });

  // Agrega los nodos al DOM en una sola operación
  listTasks.appendChild(fragment);
  updateCounter(values.length, done);
};

/* 7) ACCIONES (check / deshacer / eliminar) con delegación de eventos */
listTasks.addEventListener("click", (e) => btnAction(e));

const btnAction = (e) => {
  const btn = e.target.closest("[data-action]");
  if (!btn) return;

  const id = btn.dataset.id;
  const action = btn.dataset.action;

  if (action === "check") {
    tasks[id].state = true;       // true = completada
  } else if (action === "undo") {
    tasks[id].state = false;      // false = pendiente
  } else if (action === "delete") {
    delete tasks[id];             // borra la tarea correspondiente del objeto
  }

  paintTasks();
  e.stopPropagation();
};

/* Utilidades */
function showMessage(text) {
  formMsg.textContent = text;
  form.classList.toggle("invalid", Boolean(text));
}

function updateCounter(total, done) {
  counter.textContent = total === 0
    ? ""
    : done + " de " + total + " completadas";
}
