let columnaIdPendienteEliminar = null;
let tareaIdPendienteEliminar = null;
const IMAGENES_TABLERO = {
    casamiento: "img/casamiento.jpg",
    cumpleanos: "img/cumpleanos.jpg",
    egreso: "img/egreso.jpg"
};
const CAPA_FONDO_TABLERO = "linear-gradient(var(--planify-board-overlay), var(--planify-board-overlay))";
const CATEGORIAS_TAREA = ["Catering", "Locaciones", "Invitados", "Proveedores"];
const PRIORIDADES_TAREA = ["alta", "media", "baja"];

const params = new URLSearchParams(window.location.search); // lee el id del tablero por URL

const estadoTablero = {
    _id: params.get("id") || null,
    nombre: "",
    color: "",
    columnaActivaMobileId: null,
    columnas: []
};

const tableroMain = document.getElementById("tablero-main");
const eventoTitulo = document.getElementById("evento-titulo");
const columnasTabsMobile = document.getElementById("columnas-tabs-mobile");
const columnasContainer = document.getElementById("columnas-container");

// Botones de acciones de columna (Escritorio y Móvil)
const btnCrearTareaMobile = document.getElementById("btn-crear-tarea-mobile");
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

// Elementos del Modal Crear / Editar Tarea
const modalFormTareaEl = document.getElementById("modalFormTarea");
const modalFormTareaInstance = new bootstrap.Modal(modalFormTareaEl);
const modalFormTareaLabel = document.getElementById("modalFormTareaLabel");
const formTarea = document.getElementById("form-tarea");
const inputTareaId = document.getElementById("input-tarea-id");
const inputTareaColumnaId = document.getElementById("input-tarea-columna-id");
const inputTareaTitulo = document.getElementById("input-tarea-titulo");
const inputTareaCategoria = document.getElementById("input-tarea-categoria");
const inputTareaFecha = document.getElementById("input-tarea-fecha");
const inputTareaPrioridad = document.getElementById("input-tarea-prioridad");
const inputTareaDescripcion = document.getElementById("input-tarea-descripcion");
const errorFormTarea = document.getElementById("error-form-tarea");
const btnGuardarTarea = document.getElementById("btn-guardar-tarea");

// Elementos del Modal Confirmar Eliminación de Tarea
const modalEliminarTareaEl = document.getElementById("modalEliminarTarea");
const modalEliminarTareaInstance = new bootstrap.Modal(modalEliminarTareaEl);
const modalEliminarTareaTitulo = document.getElementById("modalEliminarTareaTitulo");
const errorEliminarTarea = document.getElementById("error-eliminar-tarea");
const btnConfirmarEliminarTarea = document.getElementById("btn-confirmar-eliminar-tarea");

// Elementos del Modal Confirmar Eliminación de Columna
const modalEliminarColumnaEl = document.getElementById("modalEliminarColumna");
const modalEliminarColumnaInstance = new bootstrap.Modal(modalEliminarColumnaEl);
const modalEliminarColumnaTitulo = document.getElementById("modalEliminarColumnaTitulo");
const modalEliminarColumnaTexto = document.getElementById("modalEliminarColumnaTexto");
const contenedorCheckTareas = document.getElementById("contenedor-check-tareas");
const checkConfirmoBorrarTareas = document.getElementById("check-confirmo-borrar-tareas");
const btnConfirmarEliminarColumna = document.getElementById("btn-confirmar-eliminar-columna");

// Elementos del Modal Detalle de Tarea (Solo lectura)
const modalDetalleTareaEl = document.getElementById("modalDetalleTarea");
const detalleTareaTitulo = document.getElementById("detalle-tarea-titulo");
const detalleTareaDescripcion = document.getElementById("detalle-tarea-descripcion");
const detalleTareaFecha = document.getElementById("detalle-tarea-fecha");
const detalleTareaPrioridad = document.getElementById("detalle-tarea-prioridad");
const detalleTareaEtiqueta = document.getElementById("detalle-tarea-etiqueta");
const detalleTareaEstado = document.getElementById("detalle-tarea-estado");

cargarTablero(estadoTablero._id);

btnNuevaColumnaDesktop.addEventListener("click", abrirModalNuevaColumna);
btnNuevaColumnaMobile.addEventListener("click", abrirModalNuevaColumna);

btnCrearTareaMobile.addEventListener("click", () => {
    if (estadoTablero.columnaActivaMobileId) {
        abrirModalNuevaTarea(estadoTablero.columnaActivaMobileId);
    }
});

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
formTarea.addEventListener("submit", guardarTarea);

checkConfirmoBorrarTareas.addEventListener("change", (e) => {
    btnConfirmarEliminarColumna.disabled = !e.target.checked;
});

btnConfirmarEliminarColumna.addEventListener("click", confirmarEliminarColumna);
btnConfirmarEliminarTarea.addEventListener("click", confirmarEliminarTarea);

columnasContainer.addEventListener("click", (e) => {
    const btnCrearTarea = e.target.closest(".btn-crear-tarea-col");
    if (btnCrearTarea) {
        abrirModalNuevaTarea(btnCrearTarea.dataset.columnaId);
        return;
    }

    const btnEditarTarea = e.target.closest(".btn-editar-tarea");
    if (btnEditarTarea) {
        abrirModalEditarTarea(btnEditarTarea.dataset.tareaId);
        return;
    }

    const btnEliminarTarea = e.target.closest(".btn-eliminar-tarea");
    if (btnEliminarTarea) {
        solicitarEliminarTarea(btnEliminarTarea.dataset.tareaId);
        return;
    }

    const btnMover = e.target.closest(".btn-mover-tarea");
    if (btnMover) {
        moverTarea(btnMover.dataset.tareaId, btnMover.dataset.direccion);
        return;
    }

    const btnRenombrar = e.target.closest(".btn-renombrar-col");
    if (btnRenombrar) {
        abrirModalRenombrarColumna(btnRenombrar.dataset.columnaId);
        return;
    }

    const btnEliminar = e.target.closest(".btn-eliminar-col");
    if (btnEliminar) {
        solicitarEliminarColumna(btnEliminar.dataset.columnaId);
        return;
    }

    if (e.target.closest("button, a")) {
        return;
    }

    const tarjetaTarea = e.target.closest("[data-tarea-id]");
    if (tarjetaTarea) {
        abrirModalDetalleTarea(tarjetaTarea.dataset.tareaId);
    }
});

/*Carga los datos del tablero y sus columnas (GET /api/tableros/:id y GET /api/tableros/:id/columnas)*/
async function cargarTablero(tableroId) {
    try {
        let idACargar = tableroId;

        if (!idACargar) {
            const tableros = await pedirApi("/tableros");
            if (!Array.isArray(tableros) || tableros.length === 0) {
                window.location.href = "inicio.html";
                return;
            }
            idACargar = tableros[0]._id;
        }

        const [tablero, columnas] = await Promise.all([
            pedirApi(`/tableros/${idACargar}`),
            pedirApi(`/tableros/${idACargar}/columnas`)
        ]);

        estadoTablero._id = tablero._id;
        estadoTablero.nombre = tablero.nombre || "";
        estadoTablero.color = tablero.color || "";
        estadoTablero.columnas = Array.isArray(columnas) ? columnas : [];
    } catch (error) {
        console.error("Error al conectar con el backend:", error);
    }

    aplicarEncabezadoYFondo();
    renderizarTablero();
}

/*Muestra el encabezado con el nombre del evento y aplica su color o imagen de fondo*/
function aplicarEncabezadoYFondo() {
    eventoTitulo.textContent = estadoTablero.nombre;

    const fondo = (estadoTablero.color || "").trim();
    tableroMain.style.backgroundColor = "";
    tableroMain.style.backgroundImage = CAPA_FONDO_TABLERO;
    if (!fondo) {
        return;
    }

    if (CSS.supports("color", fondo)) {
        tableroMain.style.backgroundColor = fondo;
        return;
    }

    if (fondo.startsWith("url(")) {
        tableroMain.style.backgroundImage = `${CAPA_FONDO_TABLERO}, ${fondo}`;
        return;
    }

    const nombreImagen = fondo.split(/[\\/]/).pop().toLowerCase();
    const nombreBase = nombreImagen.replace(/\.[^.]+$/, "");
    const rutaImagen = IMAGENES_TABLERO[nombreBase]
        || (/^(https?:\/\/|\/|\.\/|\.\.\/|img\/|[a-z]:[\\/])/i.test(fondo) ? fondo : null)
        || (/\.(jpg|jpeg|png|svg|webp)$/i.test(nombreImagen) ? `img/${nombreImagen}` : null);

    if (rutaImagen) {
        tableroMain.style.backgroundImage = `${CAPA_FONDO_TABLERO}, url("${rutaImagen}")`;
    }
}

/*Ordena las columnas y actualiza tanto las pestañas móviles como las columnas del tablero*/
function renderizarTablero() {
    estadoTablero.columnas.sort((a, b) => a.orden - b.orden);

    const existeActiva = estadoTablero.columnas.some(
        (col) => col._id === estadoTablero.columnaActivaMobileId
    );
    if (!existeActiva) {
        estadoTablero.columnaActivaMobileId = estadoTablero.columnas.length > 0
            ? estadoTablero.columnas[0]._id
            : null;
    }

    renderizarTabsMobile();
    renderizarColumnas();
}

/*Renderiza los botones de pestañas para cambiar de columna en pantalla móvil*/
function renderizarTabsMobile() {
    columnasTabsMobile.innerHTML = "";

    estadoTablero.columnas.forEach((columna) => {
        const esActiva = columna._id === estadoTablero.columnaActivaMobileId;
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = esActiva
            ? "btn btn-planify rounded-pill px-3 py-1 fw-bold text-nowrap btn-sm"
            : "btn bg-columna text-secondary-emphasis rounded-pill px-3 py-1 fw-bold text-nowrap btn-sm border-0";
        btn.textContent = columna.nombre;
        btn.addEventListener("click", () => {
            estadoTablero.columnaActivaMobileId = columna._id;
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
        const esActivaEnMobile = columna._id === estadoTablero.columnaActivaMobileId;

        const colWrapper = document.createElement("article");
        colWrapper.className = `col-12 col-md-6 col-lg-3 ${
            esActivaEnMobile ? "d-block" : "d-none d-md-block"
        }`;
        colWrapper.dataset.columnaId = columna._id;

        const headerHTML = `
            <div class="d-none d-md-flex flex-column gap-2">
                <h2 class="fs-5 fw-bold m-0">${escaparHTML(columna.nombre)}</h2>
                <div class="d-flex align-items-center gap-2 flex-wrap">
                    <button
                        type="button"
                        class="btn btn-soft-planify rounded-pill px-3 py-1 fw-semibold btn-sm btn-renombrar-col"
                        data-columna-id="${columna._id}"
                    >
                    Renombrar
                    </button>
                    <button
                        type="button"
                        class="btn bg-danger-subtle text-danger-emphasis rounded-pill px-3 py-1 fw-semibold btn-sm border-0 btn-eliminar-col"
                        data-columna-id="${columna._id}"
                    >
                    Eliminar
                    </button>
                </div>
                <button
                    type="button"
                    class="btn btn-planify rounded-pill py-2 fw-semibold w-100 mt-1 btn-crear-tarea-col"
                    data-columna-id="${columna._id}"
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
    const clasesRubro = "badge-planify";
    const descripcion = typeof tarea.descripcion === "string" ? tarea.descripcion.trim() : "";
    const esPrimeraColumna = indiceColumna === 0;
    const esUltimaColumna = indiceColumna === totalColumnas - 1;

    const descripcionHTML = descripcion
        ? `<i class="bi bi-text-left text-secondary fs-6" title="Tiene descripción" aria-label="Tiene descripción"></i>`
        : "";

    const indicadorFechaHTML = renderizarIndicadorFechaPersona5(tarea);
    const indicadorPrioridadHTML = renderizarIndicadorPrioridad(tarea.prioridad);

    // Flecha izquierda (<): oculta en la primera columna
    const flechaIzquierdaHTML = !esPrimeraColumna
        ? `<button
                type="button"
                class="btn btn-soft-planify rounded-circle btn-circle-sm d-inline-flex align-items-center justify-content-center fw-bold fs-5 p-0 btn-mover-tarea"
                data-tarea-id="${tarea._id}"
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
                data-tarea-id="${tarea._id}"
                data-direccion="siguiente"
                aria-label="Mover a la columna siguiente"
                title="Mover a la columna siguiente"
            >&#8250;</button>`
        : `<span></span>`;

    return `
    <div class="card border-0 rounded-4 shadow-sm p-3 d-flex flex-column gap-2" role="button" data-tarea-id="${tarea._id}">
        <span class="badge rounded-pill align-self-start px-3 py-2 ${clasesRubro}">
            ${escaparHTML(tarea.etiqueta)}
        </span>

        <h3 class="fs-6 fw-bold m-0 mt-1">${escaparHTML(tarea.titulo)}</h3>

        <div class="d-flex align-items-center gap-2 flex-wrap">
            ${indicadorFechaHTML}
            ${indicadorPrioridadHTML}
            ${descripcionHTML}
        </div>

        <div class="d-flex align-items-center gap-2 mt-1">
            <button
                type="button"
                class="btn btn-soft-planify rounded-pill px-3 py-1 fw-semibold btn-sm btn-editar-tarea"
                data-tarea-id="${tarea._id}"
            >
                Editar
            </button>
            <button
                type="button"
                class="btn bg-danger-subtle text-danger-emphasis rounded-pill px-3 py-1 fw-semibold btn-sm border-0 btn-eliminar-tarea"
                data-tarea-id="${tarea._id}"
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

function renderizarIndicadorPrioridad(prioridad) {
    const valor = typeof prioridad === "string" ? prioridad.trim() : "";
    if (!valor) return "";

    const normalizada = valor.toLowerCase();
    const clase = ["alta", "media", "baja"].includes(normalizada)
        ? `badge-prioridad-${normalizada}`
        : "badge-prioridad-otra";

    return `<span class="badge rounded-pill ${clase}">Prioridad ${escaparHTML(valor)}</span>`;
}

/*Punto de integración del componente de indicador de fecha (armado por la Persona 5)*/
function renderizarIndicadorFechaPersona5(tarea) {
    if (typeof window.crearIndicadorFecha === "function") {
        return window.crearIndicadorFecha(tarea.fechaLimite);
    }

    if (!tarea.fechaLimite) return "";

    const fecha = new Date(tarea.fechaLimite);
    if (Number.isNaN(fecha.getTime())) return "";

    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);
    const limite = new Date(fecha);
    limite.setHours(0, 0, 0, 0);
    const diffDias = Math.round((limite - hoy) / (1000 * 60 * 60 * 24));

    let estado = limite.toLocaleDateString("es-AR");
    let clasesFecha = "bg-secondary-subtle text-secondary-emphasis";

    if (diffDias < 0) {
        estado = "Vencida";
        clasesFecha = "bg-danger-subtle text-danger-emphasis";
    } else if (diffDias === 0) {
        estado = "Vence hoy";
        clasesFecha = "bg-warning-subtle text-warning-emphasis";
    } else if (diffDias === 1) {
        estado = "Vence mañana";
        clasesFecha = "bg-warning-subtle text-warning-emphasis";
    }

    return `<span class="badge rounded-pill px-3 py-2 ${clasesFecha}">${escaparHTML(estado)}</span>`;
}

/*Mueve una tarea a la columna anterior o siguiente (PATCH /api/tareas/:id/mover)*/
async function moverTarea(tareaId, direccion) {
    let indiceColOrigen = -1;
    let indiceTarea = -1;

    estadoTablero.columnas.forEach((col, cIdx) => {
        const tIdx = (col.tareas || []).findIndex((t) => t._id === tareaId);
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
        const tareaActualizada = await pedirApi(`/tareas/${tareaId}/mover`, {
            method: "PATCH",
            body: JSON.stringify({ columna: columnaDestino._id })
        });

        estadoTablero.columnas[indiceColOrigen].tareas.splice(indiceTarea, 1);
        if (!columnaDestino.tareas) columnaDestino.tareas = [];
        columnaDestino.tareas.push(tareaActualizada);
        estadoTablero.columnaActivaMobileId = columnaDestino._id;

        renderizarTablero();
    } catch (error) {
        console.error("Error al mover la tarea en el servidor:", error);
    }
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
    const columna = estadoTablero.columnas.find((c) => c._id === columnaId);
    if (!columna) return;

    modalFormColumnaLabel.textContent = "Renombrar columna";
    inputColumnaId.value = columna._id;
    inputColumnaTitulo.value = columna.nombre;
    modalFormColumnaInstance.show();
}

/*Crea una nueva columna (POST /api/columnas) o renombra una existente (PUT /api/columnas/:id)*/
async function guardarColumna(evento) {
    evento.preventDefault();

    const idInput = inputColumnaId.value.trim();
    const nuevoNombre = inputColumnaTitulo.value.trim();
    if (!nuevoNombre) return;

    try {
        if (idInput) {
            const columnaActualizada = await pedirApi(`/columnas/${idInput}`, {
                method: "PUT",
                body: JSON.stringify({ nombre: nuevoNombre })
            });
            const columna = estadoTablero.columnas.find((c) => c._id === idInput);
            if (columna) {
                columna.nombre = columnaActualizada.nombre;
            }
        } else {
            const nuevaColumna = await pedirApi("/columnas", {
                method: "POST",
                body: JSON.stringify({
                    tablero: estadoTablero._id,
                    nombre: nuevoNombre
                })
            });
            estadoTablero.columnas.push({
                ...nuevaColumna,
                tareas: []
            });
            estadoTablero.columnaActivaMobileId = nuevaColumna._id;
        }

        modalFormColumnaInstance.hide();
        renderizarTablero();
    } catch (error) {
        console.error("Error al guardar la columna en el servidor:", error);
    }
}

/*Muestra el modal para eliminar una columna (con confirmación especial si tiene tareas)*/
function solicitarEliminarColumna(columnaId) {
    const columna = estadoTablero.columnas.find((c) => c._id === columnaId);
    if (!columna) return;

    columnaIdPendienteEliminar = columna._id;

    const cantidadTareas = columna.tareas ? columna.tareas.length : 0;

    if (cantidadTareas > 0) {
        modalEliminarColumnaTitulo.textContent = `La columna «${columna.nombre}» tiene tareas`;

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
        modalEliminarColumnaTitulo.textContent = `¿Eliminar la columna «${columna.nombre}»?`;
        modalEliminarColumnaTexto.textContent = "Esta columna no tiene tareas. Esta acción no se puede deshacer.";
        contenedorCheckTareas.classList.add("d-none");
        checkConfirmoBorrarTareas.checked = true;
        btnConfirmarEliminarColumna.textContent = "Eliminar columna";
        btnConfirmarEliminarColumna.disabled = false;
    }

    modalEliminarColumnaInstance.show();
}

/*Elimina la columna seleccionada tras confirmar en el modal (DELETE /api/columnas/:id)*/
async function confirmarEliminarColumna() {
    if (columnaIdPendienteEliminar === null) return;

    const idAEliminar = columnaIdPendienteEliminar;

    try {
        await pedirApi(`/columnas/${idAEliminar}`, {
            method: "DELETE"
        });

        estadoTablero.columnas = estadoTablero.columnas.filter(
            (col) => col._id !== idAEliminar
        );

        columnaIdPendienteEliminar = null;
        modalEliminarColumnaInstance.hide();
        renderizarTablero();
    } catch (error) {
        console.error("Error al eliminar la columna en el servidor:", error);
    }
}

/*Busca una tarea por ID dentro de todas las columnas del tablero*/
function buscarTareaPorId(tareaId) {
    for (const columna of estadoTablero.columnas) {
        const tarea = (columna.tareas || []).find((t) => t._id === tareaId);
        if (tarea) {
            return { tarea, columna };
        }
    }
    return null;
}

/*Abre el modal de detalle de solo lectura con los datos de la tarea seleccionada*/
function abrirModalDetalleTarea(tareaId) {
    if (!modalDetalleTareaEl) return;

    const encontrada = buscarTareaPorId(tareaId);
    if (!encontrada) return;

    const { tarea, columna } = encontrada;

    if (detalleTareaTitulo) {
        detalleTareaTitulo.textContent = tarea.titulo || "Sin título";
    }

    const descripcion = typeof tarea.descripcion === "string" ? tarea.descripcion.trim() : "";
    if (detalleTareaDescripcion) {
        detalleTareaDescripcion.textContent = descripcion || "Sin descripción.";
    }

    if (detalleTareaFecha) {
        if (tarea.fechaLimite) {
            const fecha = new Date(tarea.fechaLimite);
            detalleTareaFecha.textContent = Number.isNaN(fecha.getTime())
                ? "Sin fecha límite"
                : fecha.toLocaleDateString("es-AR");
        } else {
            detalleTareaFecha.textContent = "Sin fecha límite";
        }
    }

    if (detalleTareaPrioridad) {
        detalleTareaPrioridad.innerHTML = tarea.prioridad
            ? renderizarIndicadorPrioridad(tarea.prioridad)
            : "Sin prioridad";
    }

    if (detalleTareaEtiqueta) {
        detalleTareaEtiqueta.textContent = tarea.etiqueta || "Sin etiqueta";
    }

    if (detalleTareaEstado) {
        detalleTareaEstado.textContent = columna?.nombre || "Sin estado";
    }

    bootstrap.Modal.getOrCreateInstance(modalDetalleTareaEl).show();
}

/*Convierte una fecha ISO a formato YYYY-MM-DD en zona horaria local para <input type="date">*/
function formatearFechaParaInput(fechaISO) {
    if (!fechaISO) return "";
    const fecha = new Date(fechaISO);
    if (Number.isNaN(fecha.getTime())) return "";
    const anio = fecha.getFullYear();
    const mes = String(fecha.getMonth() + 1).padStart(2, "0");
    const dia = String(fecha.getDate()).padStart(2, "0");
    return `${anio}-${mes}-${dia}`;
}

/*Convierte un valor YYYY-MM-DD a ISO usando mediodía local para evitar desfases de día por huso horario*/
function convertirInputFechaAISO(valorFecha) {
    if (!valorFecha) return null;
    const [anio, mes, dia] = valorFecha.split("-").map(Number);
    if (!anio || !mes || !dia) return null;
    return new Date(anio, mes - 1, dia, 12, 0, 0).toISOString();
}

function mostrarErrorFormTarea(mensaje) {
    errorFormTarea.textContent = mensaje;
    errorFormTarea.classList.remove("d-none");
}

function ocultarErrorFormTarea() {
    errorFormTarea.textContent = "";
    errorFormTarea.classList.add("d-none");
}

/*Abre el modal vacío para crear una nueva tarea en la columna indicada*/
function abrirModalNuevaTarea(columnaId) {
    const columna = estadoTablero.columnas.find((c) => c._id === columnaId);
    if (!columna) return;

    ocultarErrorFormTarea();
    modalFormTareaLabel.textContent = "Nueva tarea";
    btnGuardarTarea.textContent = "Crear tarea";
    inputTareaId.value = "";
    inputTareaColumnaId.value = columna._id;
    inputTareaTitulo.value = "";
    inputTareaCategoria.value = "";
    inputTareaFecha.value = "";
    inputTareaPrioridad.value = "";
    inputTareaDescripcion.value = "";
    modalFormTareaInstance.show();
}

/*Abre el modal precargado con los datos de una tarea existente para editarla*/
function abrirModalEditarTarea(tareaId) {
    const encontrada = buscarTareaPorId(tareaId);
    if (!encontrada) return;

    const { tarea, columna } = encontrada;
    ocultarErrorFormTarea();
    modalFormTareaLabel.textContent = "Editar tarea";
    btnGuardarTarea.textContent = "Guardar cambios";
    inputTareaId.value = tarea._id;
    inputTareaColumnaId.value = columna._id;
    inputTareaTitulo.value = tarea.titulo || "";

    const categoriaEncontrada = CATEGORIAS_TAREA.find(
        (cat) => cat.toLowerCase() === (tarea.etiqueta || "").trim().toLowerCase()
    );
    inputTareaCategoria.value = categoriaEncontrada || "";

    inputTareaFecha.value = formatearFechaParaInput(tarea.fechaLimite);

    const prioridadNormalizada = (tarea.prioridad || "").trim().toLowerCase();
    inputTareaPrioridad.value = PRIORIDADES_TAREA.includes(prioridadNormalizada)
        ? prioridadNormalizada
        : "";

    inputTareaDescripcion.value = typeof tarea.descripcion === "string" ? tarea.descripcion : "";
    modalFormTareaInstance.show();
}

/*Crea una nueva tarea (POST /api/tareas) o actualiza una existente (PUT /api/tareas/:id)*/
async function guardarTarea(evento) {
    evento.preventDefault();
    ocultarErrorFormTarea();

    const tareaId = inputTareaId.value.trim();
    const columnaId = inputTareaColumnaId.value.trim();
    const titulo = inputTareaTitulo.value.trim();
    const categoria = inputTareaCategoria.value;
    const fecha = inputTareaFecha.value;
    const prioridad = inputTareaPrioridad.value;
    const descripcion = inputTareaDescripcion.value.trim();

    if (!titulo) {
        mostrarErrorFormTarea("El nombre de la tarea es obligatorio.");
        return;
    }
    if (!CATEGORIAS_TAREA.includes(categoria)) {
        mostrarErrorFormTarea("Seleccioná una categoría válida.");
        return;
    }
    if (!fecha) {
        mostrarErrorFormTarea("La fecha de vencimiento es obligatoria.");
        return;
    }
    if (!PRIORIDADES_TAREA.includes(prioridad)) {
        mostrarErrorFormTarea("Seleccioná una prioridad válida.");
        return;
    }

    const fechaLimite = convertirInputFechaAISO(fecha);
    if (!fechaLimite) {
        mostrarErrorFormTarea("La fecha de vencimiento no es válida.");
        return;
    }

    btnGuardarTarea.disabled = true;

    try {
        if (tareaId) {
            const tareaActualizada = await pedirApi(`/tareas/${tareaId}`, {
                method: "PUT",
                body: JSON.stringify({
                    titulo,
                    etiqueta: categoria,
                    fechaLimite,
                    prioridad,
                    descripcion
                })
            });

            for (const col of estadoTablero.columnas) {
                const idx = (col.tareas || []).findIndex((t) => t._id === tareaId);
                if (idx !== -1) {
                    col.tareas[idx] = tareaActualizada;
                    break;
                }
            }
        } else {
            if (!columnaId) {
                mostrarErrorFormTarea("No se encontró la columna destino.");
                return;
            }

            const nuevaTarea = await pedirApi("/tareas", {
                method: "POST",
                body: JSON.stringify({
                    columna: columnaId,
                    titulo,
                    etiqueta: categoria,
                    fechaLimite,
                    prioridad,
                    descripcion
                })
            });

            const columna = estadoTablero.columnas.find((c) => c._id === columnaId);
            if (columna) {
                if (!Array.isArray(columna.tareas)) columna.tareas = [];
                columna.tareas.push(nuevaTarea);
            }
        }

        modalFormTareaInstance.hide();
        renderizarTablero();
    } catch (error) {
        console.error("Error al guardar la tarea en el servidor:", error);
        mostrarErrorFormTarea(error.message || "No se pudo guardar la tarea.");
    } finally {
        btnGuardarTarea.disabled = false;
    }
}

/*Muestra el modal de confirmación para eliminar una tarea*/
function solicitarEliminarTarea(tareaId) {
    const encontrada = buscarTareaPorId(tareaId);
    if (!encontrada) return;

    tareaIdPendienteEliminar = encontrada.tarea._id;
    errorEliminarTarea.textContent = "";
    errorEliminarTarea.classList.add("d-none");
    modalEliminarTareaTitulo.textContent = `¿Eliminar la tarea «${encontrada.tarea.titulo}»?`;
    modalEliminarTareaInstance.show();
}

/*Elimina la tarea seleccionada tras confirmar en el modal (DELETE /api/tareas/:id)*/
async function confirmarEliminarTarea() {
    if (tareaIdPendienteEliminar === null) return;

    const idAEliminar = tareaIdPendienteEliminar;
    btnConfirmarEliminarTarea.disabled = true;
    errorEliminarTarea.textContent = "";
    errorEliminarTarea.classList.add("d-none");

    try {
        await pedirApi(`/tareas/${idAEliminar}`, {
            method: "DELETE"
        });

        for (const col of estadoTablero.columnas) {
            if (Array.isArray(col.tareas)) {
                col.tareas = col.tareas.filter((t) => t._id !== idAEliminar);
            }
        }

        tareaIdPendienteEliminar = null;
        modalEliminarTareaInstance.hide();
        renderizarTablero();
    } catch (error) {
        console.error("Error al eliminar la tarea en el servidor:", error);
        errorEliminarTarea.textContent = error.message || "No se pudo eliminar la tarea.";
        errorEliminarTarea.classList.remove("d-none");
    } finally {
        btnConfirmarEliminarTarea.disabled = false;
    }
}

/*Escapa caracteres especiales para evitar inyección HTML*/
function escaparHTML(texto) {
    const div = document.createElement("div");
    div.textContent = texto ?? "";
    return div.innerHTML;
}