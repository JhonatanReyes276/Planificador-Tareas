class TaskManager {
    constructor(currentId = 0) {
        this.tasks = [];
        this.currentId = currentId;
    }

    guardar() {
        const data = {
            tasks: this.tasks,
            currentId: this.currentId
        };
        localStorage.setItem('tasks', JSON.stringify(data));
    }

    cargar() {
        const c = localStorage.getItem('tasks');
        if (!c) return;

        try {
            const data = JSON.parse(c);
            this.currentId = Number(data.currentId) || 0;

            if (Array.isArray(data.tasks)) {
                this.tasks = data.tasks.map((task) => ({
                    id: task.id,
                    nombre: task.nombre,
                    descripcion: task.descripcion,
                    limite: task.limite,
                    estado: task.estado,
                    subtareas: Array.isArray(task.subtareas) ? task.subtareas : []
                }));
            }

            this.render();
        } catch (error) {
            console.error('Error al cargar tareas desde localStorage:', error);
        }
    }

    addTask(nombre, descripcion, limite, estado = "POR HACER") {
        const task = {
            id: ++this.currentId,
            nombre: nombre,
            descripcion: descripcion,
            limite: limite,
            estado: estado,
            subtareas: []
        };

        this.tasks.push(task);
        this.guardar();
        this.render();
    }

    getTaskById(taskId) {
        let foundTask;
        for (let task of this.tasks) {
            if (task.id === taskId) {
                foundTask = task;
            }
        }
        return foundTask;
    }

    formatearFecha(limite) {
        if (!limite) return limite;
        const partes = limite.split('-');
        return partes.length === 3 ? `${partes[2]}/${partes[1]}/${partes[0]}` : limite;
    }

    calcularDiasRestantes(limite) {
        if (!limite) return null;
        const partes = limite.split('-');
        if (partes.length !== 3) return null;

        const hoy = new Date();
        const inicioHoy = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate());
        const fechaLimite = new Date(
            Number(partes[0]),
            Number(partes[1]) - 1,
            Number(partes[2])
        );

        const msPorDia = 1000 * 60 * 60 * 24;
        return Math.round((fechaLimite - inicioHoy) / msPorDia);
    }

    obtenerIndicadorUrgencia(limite) {
        const dias = this.calcularDiasRestantes(limite);
        if (dias === null) {
            return { clase: 'urgencia-baja', texto: 'Sin fecha' };
        }
        if (dias <= 1) {
            return { clase: 'urgencia-alta', texto: dias < 0 ? 'Vencida' : `Urgente: Queda ${dias} dia` };
        }
        if (dias <= 3) {
            return { clase: 'urgencia-media', texto: `Quedan ${dias} dias` };
        }
        return { clase: 'urgencia-baja', texto: `Quedan ${dias} dias` };
    }

    createTaskHtml(id, nombre, descripcion, limite, estado) {
        const fechaFormateada = this.formatearFecha(limite);
        const urgencia = this.obtenerIndicadorUrgencia(limite);

        return `
            <div class="row g-3 align-items-center mb-3" data-task-id="${id}">
                <div class="col-12 col-md-8">
                    <div class="card text-bg-dark">
                        <h5 class="card-header d-flex justify-content-between align-items-center">
                            <span>Tarea ${id}</span>
                            <span class="indicador-urgencia ${urgencia.clase}" title="Tiempo restante hasta la fecha límite">
                                <span class="indicador-punto"></span>
                                <span>${urgencia.texto}</span>
                            </span>
                        </h5>
                        <div class="card-body">
                            <h5 class="card-title">${nombre}</h5>
                            <p class="card-text mb-1"><strong>Descripción:</strong> ${descripcion}</p>
                            <p class="card-text mb-1"><strong>Límite de realización:</strong> ${fechaFormateada}</p>
                            <p class="card-text mb-0 estado-texto"><strong>Estado:</strong> <strong>${estado}</strong></p>
                        </div>
                    </div>
                </div>
                <div class="col-12 col-md-4 d-flex flex-column align-items-center justify-content-center gap-1 mt-2 mt-md-0">
    <button type="button" class="focus-button btn btn-outline-dark btn-sm w-100" data-task-id="${id}">
        <i class="bi bi-play-circle me-1"></i>Enfocar
    </button>
    <div class="d-flex justify-content-center gap-1 w-100">
        <button type="button" class="done-button btn btn-success btn-sm flex-fill">
            Finalizada
        </button>
        <button type="button" class="delete-button btn btn-danger btn-sm flex-fill" data-task-id="${id}">
            Eliminar
        </button>
    </div>
</div>
            </div>
        `;
    }

    crearTareaFinalizada(id, nombre, descripcion) {
        return `
            <li class="list-group-item d-flex justify-content-between align-items-start" data-task-id="${id}">
                <div class="ms-2 me-auto">
                    <div class="fw-bold">${nombre}</div>
                    <p class="mb-0">${descripcion}</p>
                    <button type="button" class="reopen-button btn btn-outline-secondary btn-sm mt-1">
                        Falta completar
                    </button>
                </div>
                <span class="badge text-bg-success text-light rounded-pill">✓</span>
            </li>
        `;
    }

    render() {
        const seccion = document.querySelector('#tarjetas');
        const listaFinalizadas = document.querySelector('#listaFinalizadas');
        const filtroSelect = document.querySelector('#filtroPrioridad');
        const criterioOrden = filtroSelect ? filtroSelect.value : 'urgencia-asc';

        if (seccion) {
            const tareasVigentes = this.tasks.filter((task) => task.estado !== "FINALIZADA");

            const tareasOrdenadas = [...tareasVigentes].sort((a, b) => {
                if (criterioOrden === 'defecto') return 0;

                const diasA = this.calcularDiasRestantes(a.limite);
                const diasB = this.calcularDiasRestantes(b.limite);

                return criterioOrden === 'urgencia-desc' ? diasB - diasA : diasA - diasB;
            });

            seccion.innerHTML = tareasOrdenadas
                .map((task) =>
                    this.createTaskHtml(
                        task.id,
                        task.nombre,
                        task.descripcion,
                        task.limite,
                        task.estado
                    )
                )
                .join('');
        }

        if (listaFinalizadas) {
            listaFinalizadas.innerHTML = this.tasks
                .filter((task) => task.estado === "FINALIZADA")
                .map((task) =>
                    this.crearTareaFinalizada(
                        task.id,
                        task.nombre,
                        task.descripcion,
                        task.limite
                    )
                )
                .join('');
        }
    }

    deleteTask(taskId) {
        const idNum = Number(taskId);
        this.tasks = this.tasks.filter((task) => task.id !== idNum);
        this.guardar();
        this.render();
    }
}