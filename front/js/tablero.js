const API_URL = "http://localhost:4000/api";

const estadoTablero = {
    id: 1,
    nombre: "Casamiento Sofía y Lucas",
    colorFondo: "",
    imagenFondo: "",
  columnaActivaMobileId: 2, // "En gestión" activa por defecto en móvil
    columnas: [
    {
        id: 1,
        titulo: "Por confirmar",
        orden: 1,
        tareas: [
        {
            id: 101,
            titulo: "Contratar DJ",
            rubro: "Proveedores",
            descripcion: "",
            fechaLimite: "2026-11-27",
            estadoFecha: "Vence mañana"
        },
        {
            id: 102,
            titulo: "Elegir salón",
            rubro: "Locaciones",
            descripcion: "",
            fechaLimite: "2026-12-15",
            estadoFecha: "Fecha futura"
        }
        ]
    },
    {
        id: 2,
        titulo: "En gestión",
        orden: 2,
        tareas: [
        {
            id: 103,
            titulo: "Menú del catering",
            rubro: "Catering",
            descripcion: "Confirmar el menú y la cantidad de invitados con el proveedor.",
            fechaLimite: "2026-11-20",
            estadoFecha: "Vencida"
        }
        ]
    },
    {
        id: 3,
        titulo: "Confirmado",
        orden: 3,
        tareas: [
        {
            id: 104,
            titulo: "Lista de invitados",
            rubro: "Invitados",
            descripcion: "",
            fechaLimite: "2026-11-26",
            estadoFecha: "Vence hoy"
        }
        ]
    },
    {
        id: 4,
        titulo: "Listo",
        orden: 4,
        tareas: [
        {
            id: 105,
            titulo: "Reservar fotógrafo",
            rubro: "Proveedores",
            descripcion: "",
            fechaLimite: "2026-12-20",
            estadoFecha: "Fecha futura"
        }
        ]
    }
    ]
};

let columnaIdPendienteEliminar = null;

const params = new URLSearchParams(window.location.search); //lee el id del tablero por URL
const tableroMain = document.getElementById("tablero-main");
const eventoTitulo = document.getElementById("evento-titulo");
const columnasTabsMobile = document.getElementById("columnas-tabs-mobile");
const columnasContainer = document.getElementById("columnas-container");

// Botones de acciones de columna (Escritorio y Móvil)
const btnNuevaColumnaDesktop = document.getElementById("btn-nueva-columna-desktop");
const btnNuevaColumnaMobile = document.getElementById("btn-nueva-columna-mobile");
const btnRenombrarColumnaMobile = document.getElementById("btn-renombrar-columna-mobile");
const btnEliminarColumnaMobile = document.getElementById("btn-eliminar-columna-mobile");

// Elementos del Modal Agregar / Renombrar Columna
const modalFormColumnaEl = document.getElementById("modalFormColumna");
const modalFormColumnaInstance = new bootstrap.Modal(modalFormColumnaEl);
const modalFormColumnaLabel = document.getElementById("modalFormColumnaLabel");
const formColumna = document.getElementById("form-columna");
const inputColumnaId = document.getElementById("input-columna-id");
const inputColumnaTitulo = document.getElementById("input-columna-titulo");

// Elementos del Modal Confirmar Eliminación de Columna
const modalEliminarColumnaEl = document.getElementById("modalEliminarColumna");
const modalEliminarColumnaInstance = new bootstrap.Modal(modalEliminarColumnaEl);
const modalEliminarColumnaTitulo = document.getElementById("modalEliminarColumnaTitulo");
const modalEliminarColumnaTexto = document.getElementById("modalEliminarColumnaTexto");
const contenedorCheckTareas = document.getElementById("contenedor-check-tareas");
const checkConfirmoBorrarTareas = document.getElementById("check-confirmo-borrar-tareas");
const btnConfirmarEliminarColumna = document.getElementById("btn-confirmar-eliminar-columna");

document.addEventListener("DOMContentLoaded", () => {
    cargarTablero(estadoTablero.id);
});

btnNuevaColumnaDesktop.addEventListener("click", abrirModalNuevaColumna);
btnNuevaColumnaMobile.addEventListener("click", abrirModalNuevaColumna);

btnRenombrarColumnaMobile.addEventListener("click", () => {
    if (estadoTablero.columnaActivaMobileId) {
        abrirModalRenombrarColumna(estadoTablero.columnaActivaMobileId);
    }
});

btnEliminarColumnaMobile.addEventListener("click", () => {
    if (estadoTablero.columnaActivaMobileId) {
        solicitarEliminarColumna(estadoTablero.columnaActivaMobileId);
    }
});

formColumna.addEventListener("submit", guardarColumna);

checkConfirmoBorrarTareas.addEventListener("change", (e) => {
    btnConfirmarEliminarColumna.disabled = !e.target.checked;
});

btnConfirmarEliminarColumna.addEventListener("click", confirmarEliminarColumna);

columnasContainer.addEventListener("click", (e) => {
    const btnMover = e.target.closest(".btn-mover-tarea");
    if (btnMover) {
        moverTarea(Number(btnMover.dataset.tareaId), btnMover.dataset.direccion);
    return;
    }

    const btnRenombrar = e.target.closest(".btn-renombrar-col");
    if (btnRenombrar) {
        abrirModalRenombrarColumna(Number(btnRenombrar.dataset.columnaId));
    return;
    }

    const btnEliminar = e.target.closest(".btn-eliminar-col");
    if (btnEliminar) {
        solicitarEliminarColumna(Number(btnEliminar.dataset.columnaId));
    return;
    }
});

/*Carga los datos del tablero y sus columnas (GET /api/tableros/:id/columnas)*/
async function cargarTablero(tableroId) {
    try {
        const respuesta = await fetch(`/api/tableros/${tableroId}/columnas`);
        if (!respuesta.ok) throw new Error("No se pudo cargar el tablero");
        const datos = await respuesta.json();
        estadoTablero.nombre = datos.nombre || estadoTablero.nombre;
        estadoTablero.colorFondo = datos.colorFondo || "";
        estadoTablero.imagenFondo = datos.imagenFondo || "";
        estadoTablero.columnas = datos.columnas || [];
    } catch (error) {
        console.error("Error al conectar con el backend:", error);
    }

    aplicarEncabezadoYFondo();
    renderizarTablero();
}

/*Muestra el encabezado con el nombre del evento y aplica su color o imagen de fondo*/
function aplicarEncabezadoYFondo() {
    eventoTitulo.textContent = estadoTablero.nombre;

    if (estadoTablero.colorFondo) {
    tableroMain.style.backgroundColor = estadoTablero.colorFondo;
    }

    if (estadoTablero.imagenFondo) {
    tableroMain.style.backgroundImage = estadoTablero.imagenFondo.startsWith("url")
        ? estadoTablero.imagenFondo
        : `url('${estadoTablero.imagenFondo}')`;
    } else {
    tableroMain.style.backgroundImage = "none";
    }
}

/*Ordena las columnas y actualiza tanto las pestañas móviles como las columnas del tablero*/
function renderizarTablero() {
    estadoTablero.columnas.sort((a, b) => a.orden - b.orden);

    const existeActiva = estadoTablero.columnas.some(
        (col) => col.id === estadoTablero.columnaActivaMobileId
    );
    if (!existeActiva && estadoTablero.columnas.length > 0) {
        estadoTablero.columnaActivaMobileId = estadoTablero.columnas[0].id;
    }

    renderizarTabsMobile();
    renderizarColumnas();
}

/*Renderiza los botones de pestañas para cambiar de columna en pantalla móvil*/
function renderizarTabsMobile() {
    columnasTabsMobile.innerHTML = "";

    estadoTablero.columnas.forEach((columna) => {
    const esActiva = columna.id === estadoTablero.columnaActivaMobileId;
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = esActiva
        ? "btn btn-planify rounded-pill px-3 py-1 fw-bold text-nowrap btn-sm"
        : "btn bg-columna text-secondary-emphasis rounded-pill px-3 py-1 fw-bold text-nowrap btn-sm border-0";
    btn.textContent = columna.titulo;
    btn.addEventListener("click", () => {
        estadoTablero.columnaActivaMobileId = columna.id;
        renderizarTablero();
    });
    columnasTabsMobile.appendChild(btn);
    });
}

/*Renderiza las columnas una al lado de la otra en orden*/
function renderizarColumnas() {
    columnasContainer.innerHTML = "";

    const totalColumnas = estadoTablero.columnas.length;

    estadoTablero.columnas.forEach((columna, indiceColumna) => {
    const esActivaEnMobile = columna.id === estadoTablero.columnaActivaMobileId;

    const colWrapper = document.createElement("article");
    colWrapper.className = `col-12 col-md-6 col-lg-3 ${
        esActivaEnMobile ? "d-block" : "d-none d-md-block"
    }`;
    colWrapper.dataset.columnaId = columna.id;

    const headerHTML = `
        <div class="d-none d-md-flex flex-column gap-2">
            <h2 class="fs-5 fw-bold m-0">${escaparHTML(columna.titulo)}</h2>
            <div class="d-flex align-items-center gap-2 flex-wrap">
                <button
                    type="button"
                    class="btn btn-soft-planify rounded-pill px-3 py-1 fw-semibold btn-sm btn-renombrar-col"
                    data-columna-id="${columna.id}"
                >
                Renombrar
                </button>
                <button
                    type="button"
                    class="btn bg-danger-subtle text-danger-emphasis rounded-pill px-3 py-1 fw-semibold btn-sm border-0 btn-eliminar-col"
                    data-columna-id="${columna.id}"
                >
                Eliminar
                </button>
            </div>
            <button
                type="button"
                class="btn btn-planify rounded-pill py-2 fw-semibold w-100 mt-1 btn-crear-tarea-col"
                data-columna-id="${columna.id}"
            >
                + Crear tarea
            </button>
        </div>
    `;

    let tareasHTML = "";
    if (columna.tareas && columna.tareas.length > 0) {
        tareasHTML = columna.tareas
        .map((tarea) => crearTarjetaHTML(tarea, indiceColumna, totalColumnas))
        .join("");
    } else {
        tareasHTML = `
        <div class="bg-white bg-opacity-50 border border-secondary-subtle rounded-4 p-3 text-center text-secondary small">
            Sin tareas en esta columna
        </div>
        `;
    }

    colWrapper.innerHTML = `
        <div class="bg-columna rounded-4 p-3 d-flex flex-column gap-3">
        ${headerHTML}
        <div class="d-flex flex-column gap-3">
            ${tareasHTML}
        </div>
        </div>
    `;

    columnasContainer.appendChild(colWrapper);
    });
}

/*Construye el HTML de cada tarjeta de tarea*/
function crearTarjetaHTML(tarea, indiceColumna, totalColumnas) {
    const clasesRubro = obtenerClasesRubroBootstrap(tarea.rubro);
    const tieneDescripcion = Boolean(tarea.descripcion && tarea.descripcion.trim().length > 0);
    const esPrimeraColumna = indiceColumna === 0;
    const esUltimaColumna = indiceColumna === totalColumnas - 1;

  // Ícono de descripción (≡): solo visible si la tarea tiene texto en `descripcion`
    const iconoDescripcionHTML = tieneDescripcion
    ? `<span class="fw-bold text-secondary fs-5 lh-1" title="${escaparHTML(tarea.descripcion)}" aria-label="Tiene descripción">&#8801;</span>`
    : "";

  // Indicador de fecha (Componente de Persona 5)
    const indicadorFechaHTML = renderizarIndicadorFechaPersona5(tarea);

  // Flecha izquierda (<): oculta en la primera columna
    const flechaIzquierdaHTML = !esPrimeraColumna
    ? `<button
            type="button"
            class="btn btn-soft-planify rounded-circle btn-circle-sm d-inline-flex align-items-center justify-content-center fw-bold fs-5 p-0 btn-mover-tarea"
            data-tarea-id="${tarea.id}"
            data-direccion="anterior"
            aria-label="Mover a la columna anterior"
            title="Mover a la columna anterior"
        >&#8249;</button>`
    : `<span></span>`;

  // Flecha derecha (>): oculta en la última columna
    const flechaDerechaHTML = !esUltimaColumna
    ? `<button
            type="button"
            class="btn btn-soft-planify rounded-circle btn-circle-sm d-inline-flex align-items-center justify-content-center fw-bold fs-5 p-0 btn-mover-tarea"
            data-tarea-id="${tarea.id}"
            data-direccion="siguiente"
            aria-label="Mover a la columna siguiente"
            title="Mover a la columna siguiente"
        >&#8250;</button>`
    : `<span></span>`;

    return `
    <div class="card border-0 rounded-4 shadow-sm p-3 d-flex flex-column gap-2" data-tarea-id="${tarea.id}">
        <span class="badge rounded-pill align-self-start px-3 py-2 ${clasesRubro}">
            ${escaparHTML(tarea.rubro)}
        </span>

        <h3 class="fs-6 fw-bold m-0 mt-1">${escaparHTML(tarea.titulo)}</h3>

        <div class="d-flex align-items-center gap-2 flex-wrap">
            ${indicadorFechaHTML}
            ${iconoDescripcionHTML}
        </div>

        <div class="d-flex align-items-center gap-2 mt-1">
            <button
                type="button"
                class="btn btn-soft-planify rounded-pill px-3 py-1 fw-semibold btn-sm btn-editar-tarea"
                data-tarea-id="${tarea.id}"
            >
                Editar
            </button>
            <button
                type="button"
                class="btn bg-danger-subtle text-danger-emphasis rounded-pill px-3 py-1 fw-semibold btn-sm border-0 btn-eliminar-tarea"
                data-tarea-id="${tarea.id}"
            >
                Eliminar
            </button>
        </div>

        <div class="d-flex align-items-center justify-content-between mt-1">
            ${flechaIzquierdaHTML}
            ${flechaDerechaHTML}
        </div>
    </div>
    `;
}

/*Devuelve las clases de color según el rubro (Proveedores, Locaciones, Catering, Invitados)*/
function obtenerClasesRubroBootstrap(rubro) {
    const normalizado = (rubro || "").toLowerCase().trim();
    switch (normalizado) {
        case "proveedores":
            return "bg-soft-planify";
        case "locaciones":
            return "bg-success-subtle text-success-emphasis";
        case "catering":
            return "bg-primary-subtle text-primary-emphasis";
        case "invitados":
            return "bg-danger-subtle text-danger-emphasis";
        default:
            return "bg-secondary-subtle text-secondary-emphasis";
    }
}

/*Punto de integración del componente de indicador de fecha (armado por la Persona 5)*/
function renderizarIndicadorFechaPersona5(tarea) {
    if (typeof window.crearIndicadorFecha === "function") {
        return window.crearIndicadorFecha(tarea.fechaLimite);
    }

    const estado = tarea.estadoFecha || "Fecha futura";
    let clasesFecha = "bg-secondary-subtle text-secondary-emphasis";

    if (estado.toLowerCase().includes("vencida")) {
        clasesFecha = "bg-danger-subtle text-danger-emphasis";
    } else if (estado.toLowerCase().includes("vence")) {
        clasesFecha = "bg-warning-subtle text-warning-emphasis";
    }

    return `<span class="badge rounded-pill px-3 py-2 ${clasesFecha}">${escaparHTML(estado)}</span>`;
}

/*Mueve una tarea a la columna anterior o siguiente (PATCH /api/tareas/:id/mover)*/
async function moverTarea(tareaId, direccion) {
    let indiceColOrigen = -1;
    let indiceTarea = -1;

    estadoTablero.columnas.forEach((col, cIdx) => {
        const tIdx = col.tareas.findIndex((t) => t.id === tareaId);
        if (tIdx !== -1) {
            indiceColOrigen = cIdx;
            indiceTarea = tIdx;
        }
    });

    if (indiceColOrigen === -1) return;

    const indiceColDestino = direccion === "anterior" ? indiceColOrigen - 1 : indiceColOrigen + 1;

    if (indiceColDestino < 0 || indiceColDestino >= estadoTablero.columnas.length) {
        return;
    }

    const columnaDestino = estadoTablero.columnas[indiceColDestino];

    try {
    const respuesta = await fetch(`/api/tareas/${tareaId}/mover`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
        columnaDestinoId: columnaDestino.id,
        direccion: direccion
        })
    });
    if (!respuesta.ok) throw new Error("No se pudo mover la tarea");
    } catch (error) {
    console.error("Error al mover la tarea en el servidor:", error);
    return;
    }

    const [tareaMovida] = estadoTablero.columnas[indiceColOrigen].tareas.splice(indiceTarea, 1);
    columnaDestino.tareas.push(tareaMovida);
    estadoTablero.columnaActivaMobileId = columnaDestino.id;

    renderizarTablero();
}

/*Abre el modal vacío para agregar una nueva columna*/
function abrirModalNuevaColumna() {
    modalFormColumnaLabel.textContent = "Agregar columna";
    inputColumnaId.value = "";
    inputColumnaTitulo.value = "";
    modalFormColumnaInstance.show();
}

/*Abre el modal con el título cargado para renombrar una columna*/
function abrirModalRenombrarColumna(columnaId) {
    const columna = estadoTablero.columnas.find((c) => c.id === columnaId);
    if (!columna) return;

    modalFormColumnaLabel.textContent = "Renombrar columna";
    inputColumnaId.value = String(columna.id);
    inputColumnaTitulo.value = columna.titulo;
    modalFormColumnaInstance.show();
}

/*Crea una nueva columna o guarda el nuevo nombre de una columna existente*/
async function guardarColumna(evento) {
    evento.preventDefault();

    const idInput = inputColumnaId.value;
    const nuevoTitulo = inputColumnaTitulo.value.trim();
    if (!nuevoTitulo) return;

    if (idInput) {
        const columnaId = Number(idInput);
        const columna = estadoTablero.columnas.find((c) => c.id === columnaId);
        if (columna) {
            columna.titulo = nuevoTitulo;
        }
    } else {
        const nuevoId = Date.now();
        const maxOrden = estadoTablero.columnas.reduce(
            (max, col) => Math.max(max, col.orden),
            0
        );
        estadoTablero.columnas.push({
            id: nuevoId,
            titulo: nuevoTitulo,
            orden: maxOrden + 1,
            tareas: []
        });
        estadoTablero.columnaActivaMobileId = nuevoId;
    }

    modalFormColumnaInstance.hide();
    renderizarTablero();
}

/*Muestra el modal para eliminar una columna (con confirmación especial si tiene tareas)*/
function solicitarEliminarColumna(columnaId) {
    const columna = estadoTablero.columnas.find((c) => c.id === columnaId);
    if (!columna) return;

    columnaIdPendienteEliminar = columna.id;

    const cantidadTareas = columna.tareas ? columna.tareas.length : 0;

    if (cantidadTareas > 0) {
        modalEliminarColumnaTitulo.textContent = `La columna «${columna.titulo}» tiene tareas`;

        if (cantidadTareas === 1) {
            modalEliminarColumnaTexto.textContent = `Si la eliminás, se borrará también su tarea «${columna.tareas[0].titulo}». Esta acción no se puede deshacer.`;
        } else {
            const nombresTareas = columna.tareas.map((t) => `«${t.titulo}»`).join(", ");
            modalEliminarColumnaTexto.textContent = `Si la eliminás, se borrarán también sus ${cantidadTareas} tareas (${nombresTareas}). Esta acción no se puede deshacer.`;
        }

        contenedorCheckTareas.classList.remove("d-none");
        checkConfirmoBorrarTareas.checked = false;
        btnConfirmarEliminarColumna.textContent = "Eliminar columna y tareas";
        btnConfirmarEliminarColumna.disabled = true;
        } else {
        modalEliminarColumnaTitulo.textContent = `¿Eliminar la columna «${columna.titulo}»?`;
        modalEliminarColumnaTexto.textContent = "Esta columna no tiene tareas. Esta acción no se puede deshacer.";
        contenedorCheckTareas.classList.add("d-none");
        checkConfirmoBorrarTareas.checked = true;
        btnConfirmarEliminarColumna.textContent = "Eliminar columna";
        btnConfirmarEliminarColumna.disabled = false;
        }

    modalEliminarColumnaInstance.show();
}

/*Elimina la columna seleccionada tras confirmar en el modal*/
async function confirmarEliminarColumna() {
    if (columnaIdPendienteEliminar === null) return;

        estadoTablero.columnas = estadoTablero.columnas.filter(
        (col) => col.id !== columnaIdPendienteEliminar
    );

    columnaIdPendienteEliminar = null;
    modalEliminarColumnaInstance.hide();
    renderizarTablero();
}

/*Escapa caracteres especiales para evitar inyección HTML*/
function escaparHTML(texto) {
    const div = document.createElement("div");
    div.textContent = texto ?? "";
    return div.innerHTML;
}
