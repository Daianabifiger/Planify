const contenedorColumnasModal = document.getElementById("columnas-container");
const modalDetalleEl = document.getElementById("modalDetalleTarea");
const modalDetalleInstance = modalDetalleEl ? new bootstrap.Modal(modalDetalleEl) : null;

const detalleTitulo = document.getElementById("detalle-tarea-titulo");
const detalleDescripcion = document.getElementById("detalle-tarea-descripcion");
const detalleFecha = document.getElementById("detalle-tarea-fecha");
const detallePrioridad = document.getElementById("detalle-tarea-prioridad");
const detalleEtiqueta = document.getElementById("detalle-tarea-etiqueta");
const detalleEstado = document.getElementById("detalle-tarea-estado");

if (contenedorColumnasModal && modalDetalleInstance) {
    contenedorColumnasModal.addEventListener("click", (e) => {
        if (e.target.closest("button") || e.target.closest(".btn-mover-tarea")) {
            return;
        }

        const cardTarea = e.target.closest(".card[data-tarea-id]");
        if (!cardTarea) return;

        abrirModalDetalleTarea(cardTarea.dataset.tareaId);
    });
}

function buscarTareaYColumna(tareaId) {
    for (const columna of estadoTablero.columnas || []) {
        const tarea = (columna.tareas || []).find((t) => t._id === tareaId);
        if (tarea) return { tarea, columna };
    }
    return { tarea: null, columna: null };
}

function abrirModalDetalleTarea(tareaId) {
    const { tarea, columna } = buscarTareaYColumna(tareaId);
    if (!tarea || !columna) return;

    detalleTitulo.textContent = tarea.titulo || "Sin título";

    const desc = typeof tarea.descripcion === "string" ? tarea.descripcion.trim() : "";
    if (desc) {
        detalleDescripcion.textContent = desc;
        detalleDescripcion.classList.remove("fst-italic");
    } else {
        detalleDescripcion.textContent = "Esta tarea no tiene descripción.";
        detalleDescripcion.classList.add("fst-italic");
    }

    const fechaHTML = typeof renderizarIndicadorFechaPersona5 === "function"
        ? renderizarIndicadorFechaPersona5(tarea)
        : "";
    detalleFecha.innerHTML = fechaHTML || `<span class="text-secondary small">Sin fecha</span>`;

    const prioridadHTML = typeof renderizarIndicadorPrioridad === "function"
        ? renderizarIndicadorPrioridad(tarea.prioridad)
        : "";
    detallePrioridad.innerHTML = prioridadHTML || `<span class="text-secondary small">Sin prioridad</span>`;

    const etiqueta = typeof tarea.etiqueta === "string" ? tarea.etiqueta.trim() : "";
    detalleEtiqueta.innerHTML = etiqueta
        ? `<span class="badge rounded-pill badge-planify px-3 py-2">${escaparHTML(etiqueta)}</span>`
        : `<span class="text-secondary small">Sin etiqueta</span>`;

    detalleEstado.textContent = columna.nombre;

    modalDetalleInstance.show();
}