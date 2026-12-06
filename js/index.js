const taskManager = new TaskManager();
const newTaskForm = document.getElementById("formulario");
const listaTareas = document.querySelector('#tarjetas');
const listaFinalizadas = document.querySelector('#listaFinalizadas');

const modalEliminarEl = document.getElementById('modalEliminarTarea');
const modalEliminar = modalEliminarEl ? new bootstrap.Modal(modalEliminarEl) : null;
const btnConfirmarEliminar = document.getElementById('btnConfirmarEliminar');
const nombreTareaEliminar = document.getElementById('nombreTareaEliminar');

function obtenerFechaHoy() {
    const hoy = new Date();
    const anio = hoy.getFullYear();
    const mes = String(hoy.getMonth() + 1).padStart(2, '0');
    const dia = String(hoy.getDate()).padStart(2, '0');
    return `${anio}-${mes}-${dia}`;
}

function configurarFechaMinima() {
    const inputLimite = document.querySelector('#limite');
    if (inputLimite) {
        inputLimite.setAttribute('min', obtenerFechaHoy());
    }
}

let taskIdPendienteEliminar = null;

document.addEventListener('DOMContentLoaded', () => {
    configurarFechaMinima();
    taskManager.cargar();
});

newTaskForm.addEventListener('submit', function (event) {
    event.preventDefault();

    const inputNombre = document.querySelector('#nombre');
    const inputDescripcion = document.querySelector('#descripcion');
    const inputLimite = document.querySelector('#limite');

    const nombre = inputNombre.value;
    const descripcion = inputDescripcion.value;
    const limite = inputLimite.value;

    const tarea = {
        nombre: nombre,
        descripcion: descripcion,
        limite: limite,
    };

    const esValido = validarFormulario(tarea);

    if (esValido) {
        ocultarAlerta();
        console.log("Tarea agregada exitosamente");

        taskManager.addTask(nombre, descripcion, limite);

        newTaskForm.reset();
    }
});

function validarFormulario(datos) {
    let mensajeError = "";
    const fechaHoy = obtenerFechaHoy();

    if (datos.nombre === "") {
        mensajeError = "El nombre de la tarea no puede estar vacío";
    } else if (datos.descripcion === "") {
        mensajeError = "La descripción no puede estar vacía";
    } else if (datos.limite === "") {
        mensajeError = "Debes seleccionar una fecha límite para la tarea";
    } else if (datos.limite < fechaHoy) {
        mensajeError = "La fecha límite no puede ser una fecha pasada";
    }

    if (mensajeError !== "") {
        mostrarAlerta(mensajeError);
        return false;
    }

    return true;
}

function mostrarAlerta(mensaje) {
    const alerta = document.querySelector('#alerta');
    const mensajeAlerta = document.querySelector('#mensajeAlerta');

    mensajeAlerta.textContent = mensaje;
    alerta.classList.remove('d-none');
}

function ocultarAlerta() {
    const alerta = document.querySelector('#alerta');
    alerta.classList.add('d-none');
}

listaTareas.addEventListener('click', (event) => {
    const doneBtn = event.target.closest('.done-button');
    if (doneBtn) {
        const parentTask = doneBtn.closest('[data-task-id]');
        if (!parentTask) return;

        const taskId = Number(parentTask.dataset.taskId);
        const task = taskManager.getTaskById(taskId);

        if (task) {
            task.estado = 'FINALIZADA';
            taskManager.guardar();
            taskManager.render();
        }
        return;
    }

    const deleteBtn = event.target.closest('.delete-button');
    if (!deleteBtn) return;

    const parentTask = deleteBtn.closest('[data-task-id]');
    if (!parentTask) return;

    const taskId = Number(deleteBtn.dataset.taskId || parentTask.dataset.taskId);
    const task = taskManager.getTaskById(taskId);

    taskIdPendienteEliminar = taskId;
    if (nombreTareaEliminar) {
        nombreTareaEliminar.textContent = task ? `"${task.nombre}"` : "";
    }

    if (modalEliminar) {
        modalEliminar.show();
    } else {
        taskManager.deleteTask(taskId);
        taskIdPendienteEliminar = null;
    }
});

if (btnConfirmarEliminar) {
    btnConfirmarEliminar.addEventListener('click', () => {
        if (taskIdPendienteEliminar !== null) {
            taskManager.deleteTask(taskIdPendienteEliminar);
            taskIdPendienteEliminar = null;
        }
        if (modalEliminar) {
            modalEliminar.hide();
        }
    });
}

if (modalEliminarEl) {
    modalEliminarEl.addEventListener('hidden.bs.modal', () => {
        taskIdPendienteEliminar = null;
        if (nombreTareaEliminar) {
            nombreTareaEliminar.textContent = "";
        }
    });
}

if (listaFinalizadas) {
    listaFinalizadas.addEventListener('click', (event) => {
        const reopenBtn = event.target.closest('.reopen-button');
        if (!reopenBtn) return;

        const parentTask = reopenBtn.closest('[data-task-id]');
        if (!parentTask) return;

        const taskId = Number(parentTask.dataset.taskId);
        const task = taskManager.getTaskById(taskId);

        if (task) {
            task.estado = 'POR HACER';
            taskManager.guardar();
            taskManager.render();
        }
    });
}

const filtroPrioridad = document.querySelector('#filtroPrioridad');
if (filtroPrioridad) {
    filtroPrioridad.addEventListener('change', () => {
        taskManager.render();
    });
}