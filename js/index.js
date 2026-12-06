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
    const focusBtn = event.target.closest('.focus-button');
    if (focusBtn) {
        const parentTask = focusBtn.closest('[data-task-id]');
        const taskId = Number(focusBtn.dataset.taskId || parentTask?.dataset.taskId);
        if (taskId) {
            abrirModoEnfoque(taskId);
        }
        return;
    }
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

const vistaPlanificador = document.getElementById('vistaPlanificador');
const vistaEnfoque = document.getElementById('vistaEnfoque');
const btnVolverPlanificador = document.getElementById('btnVolverPlanificador');

const enfoqueNombreTarea = document.getElementById('enfoqueNombreTarea');
const enfoqueDescripcionTarea = document.getElementById('enfoqueDescripcionTarea');
const enfoqueFechaLimite = document.getElementById('enfoqueFechaLimite');
const cronometroDisplay = document.getElementById('cronometroDisplay');
const btnToggleCronometro = document.getElementById('btnToggleCronometro');
const btnReiniciarCronometro = document.getElementById('btnReiniciarCronometro');

const formSubtarea = document.getElementById('formSubtarea');
const inputSubtarea = document.getElementById('inputSubtarea');
const listaSubtareas = document.getElementById('listaSubtareas');

const btnToggleAudio = document.getElementById('btnToggleAudio');
const selectorAmbiente = document.getElementById('selectorAmbiente');
const volumenAmbiente = document.getElementById('volumenAmbiente');

let tareaActivaId = null;
let segundosTranscurridos = 0;
let intervaloCronometro = null;

function formatearTiempo(totalSegundos) {
    const horas = String(Math.floor(totalSegundos / 3600)).padStart(2, '0');
    const minutos = String(Math.floor((totalSegundos % 3600) / 60)).padStart(2, '0');
    const segundos = String(totalSegundos % 60).padStart(2, '0');
    return `${horas}:${minutos}:${segundos}`;
}

function actualizarDisplayCronometro() {
    if (cronometroDisplay) {
        cronometroDisplay.textContent = formatearTiempo(segundosTranscurridos);
    }
}

function pausarCronometro() {
    clearInterval(intervaloCronometro);
    intervaloCronometro = null;
    if (btnToggleCronometro) {
        btnToggleCronometro.innerHTML = '<i class="bi bi-play-fill me-1"></i>Iniciar';
    }
}

function iniciarCronometro() {
    if (intervaloCronometro) return;
    intervaloCronometro = setInterval(() => {
        segundosTranscurridos++;
        actualizarDisplayCronometro();
    }, 1000);
    if (btnToggleCronometro) {
        btnToggleCronometro.innerHTML = '<i class="bi bi-pause-fill me-1"></i>Pausar';
    }
}

btnToggleCronometro?.addEventListener('click', () => {
    if (intervaloCronometro) {
        pausarCronometro();
    } else {
        iniciarCronometro();
    }
});

btnReiniciarCronometro?.addEventListener('click', () => {
    pausarCronometro();
    segundosTranscurridos = 0;
    actualizarDisplayCronometro();
});

let audioCtx = null;
let gainNode = null;
let noiseSource = null;
let reproduciendoAudio = false;

function crearRuidoRelajante(tipo) {
    const bufferSize = audioCtx.sampleRate * 3;
    const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
    const output = buffer.getChannelData(0);

    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.96900 * b2 + white * 0.1538520;
        b3 = 0.86650 * b3 + white * 0.3104856;
        b4 = 0.55000 * b4 + white * 0.5329522;
        b5 = -0.7616 * b5 - white * 0.0168980;
        output[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.04;
        b6 = white * 0.115926;
    }

    const source = audioCtx.createBufferSource();
    source.buffer = buffer;
    source.loop = true;

    const filter = audioCtx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = tipo === 'profundo' ? 320 : 750;

    source.connect(filter);
    filter.connect(gainNode);
    return source;
}

function iniciarAudioRelajante() {
    if (!audioCtx) {
        const AudioContextClass = window.AudioContext || window.webkitAudioContext;
        audioCtx = new AudioContextClass();
        gainNode = audioCtx.createGain();
        gainNode.connect(audioCtx.destination);
    }
    if (audioCtx.state === 'suspended') {
        audioCtx.resume();
    }
    detenerAudioRelajante(false);

    gainNode.gain.value = Number(volumenAmbiente?.value ?? 0.35);
    noiseSource = crearRuidoRelajante(selectorAmbiente?.value || 'suave');
    noiseSource.start();
    reproduciendoAudio = true;

    if (btnToggleAudio) {
        btnToggleAudio.innerHTML = '<i class="bi bi-volume-mute me-1"></i>Pausar';
    }
}

function detenerAudioRelajante(actualizarBoton = true) {
    if (noiseSource) {
        try {
            noiseSource.stop();
            noiseSource.disconnect();
        } catch (_) {}
        noiseSource = null;
    }
    reproduciendoAudio = false;
    if (actualizarBoton && btnToggleAudio) {
        btnToggleAudio.innerHTML = '<i class="bi bi-volume-up me-1"></i>Reproducir';
    }
}

btnToggleAudio?.addEventListener('click', () => {
    if (reproduciendoAudio) {
        detenerAudioRelajante();
    } else {
        iniciarAudioRelajante();
    }
});

selectorAmbiente?.addEventListener('change', () => {
    if (reproduciendoAudio) {
        iniciarAudioRelajante();
    }
});

volumenAmbiente?.addEventListener('input', () => {
    if (gainNode) {
        gainNode.gain.value = Number(volumenAmbiente.value);
    }
});

function renderSubtareas(tarea) {
    if (!listaSubtareas || !tarea) return;

    if (!tarea.subtareas.length) {
        listaSubtareas.innerHTML = `
            <li class="list-group-item text-center py-3" style="color: var(--texto-secundario);">
                Aún no hay subtareas en esta sesión.
            </li>
        `;
        return;
    }

    listaSubtareas.innerHTML = tarea.subtareas
        .map(
            (sub) => `
            <li class="list-group-item d-flex justify-content-between align-items-center gap-2" data-subtask-id="${sub.id}">
                <div class="form-check m-0 d-flex align-items-center gap-2">
                    <input class="form-check-input check-subtarea" type="checkbox" id="sub-${sub.id}" ${sub.completada ? 'checked' : ''}>
                    <label class="form-check-label ${sub.completada ? 'text-decoration-line-through opacity-75' : ''}" for="sub-${sub.id}">
                        ${sub.titulo}
                    </label>
                </div>
                <button type="button" class="btn btn-sm btn-outline-danger eliminar-subtarea" aria-label="Eliminar subtarea">
                    <i class="bi bi-trash"></i>
                </button>
            </li>
        `
        )
        .join('');
}

formSubtarea?.addEventListener('submit', (e) => {
    e.preventDefault();
    const titulo = inputSubtarea.value.trim();
    if (!titulo || tareaActivaId === null) return;

    const tarea = taskManager.getTaskById(tareaActivaId);
    if (!tarea) return;

    tarea.subtareas.push({
        id: Date.now(),
        titulo,
        completada: false
    });

    taskManager.guardar();
    renderSubtareas(tarea);
    inputSubtarea.value = '';
});

listaSubtareas?.addEventListener('change', (e) => {
    const check = e.target.closest('.check-subtarea');
    if (!check || tareaActivaId === null) return;

    const item = check.closest('[data-subtask-id]');
    const subId = Number(item?.dataset.subtaskId);
    const tarea = taskManager.getTaskById(tareaActivaId);
    const sub = tarea?.subtareas.find((s) => s.id === subId);

    if (sub) {
        sub.completada = check.checked;
        taskManager.guardar();
        renderSubtareas(tarea);
    }
});

listaSubtareas?.addEventListener('click', (e) => {
    const btnEliminar = e.target.closest('.eliminar-subtarea');
    if (!btnEliminar || tareaActivaId === null) return;

    const item = btnEliminar.closest('[data-subtask-id]');
    const subId = Number(item?.dataset.subtaskId);
    const tarea = taskManager.getTaskById(tareaActivaId);

    if (tarea) {
        tarea.subtareas = tarea.subtareas.filter((s) => s.id !== subId);
        taskManager.guardar();
        renderSubtareas(tarea);
    }
});

function abrirModoEnfoque(taskId) {
    const tarea = taskManager.getTaskById(taskId);
    if (!tarea) return;

    tareaActivaId = taskId;
    segundosTranscurridos = 0;
    pausarCronometro();
    actualizarDisplayCronometro();

    if (enfoqueNombreTarea) enfoqueNombreTarea.textContent = tarea.nombre;
    if (enfoqueDescripcionTarea) enfoqueDescripcionTarea.textContent = tarea.descripcion;
    if (enfoqueFechaLimite) {
        enfoqueFechaLimite.textContent = `Límite: ${taskManager.formatearFecha(tarea.limite)}`;
        enfoqueFechaLimite.style.color = 'var(--color-primario-hover)';
    }

    renderSubtareas(tarea);

    vistaPlanificador?.classList.add('d-none');
    vistaEnfoque?.classList.remove('d-none');
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

btnVolverPlanificador?.addEventListener('click', () => {
    pausarCronometro();
    detenerAudioRelajante();
    tareaActivaId = null;

    vistaEnfoque?.classList.add('d-none');
    vistaPlanificador?.classList.remove('d-none');
    taskManager.render();
});