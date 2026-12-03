// Elementos del Modal Detalle de Tarea (Solo lectura)
const modalDetalleTareaEl = document.getElementById("modalDetalleTarea");
const detalleTareaTitulo = document.getElementById("detalle-tarea-titulo");
const detalleTareaDescripcion = document.getElementById("detalle-tarea-descripcion");
const detalleTareaFecha = document.getElementById("detalle-tarea-fecha");
const detalleTareaPrioridad = document.getElementById("detalle-tarea-prioridad");
const detalleTareaEtiqueta = document.getElementById("detalle-tarea-etiqueta");
const detalleTareaEstado = document.getElementById("detalle-tarea-estado");

function obtenerInstanciaModalDetalle() {
    if (!modalDetalleTareaEl || typeof bootstrap === "undefined") {
        return null;
    }
    return bootstrap.Modal.getOrCreateInstance(modalDetalleTareaEl);
}

function formatearFechaDetalle(fechaISO) {
    if (!fechaISO) {
        return "Sin fecha límite";
    }

    const fecha = new Date(fechaISO);
    if (Number.isNaN(fecha.getTime())) {
        return "Sin fecha límite";
    }

    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);
    const limite = new Date(fecha);
    limite.setHours(0, 0, 0, 0);
    const diffDias = Math.round((limite - hoy) / (1000 * 60 * 60 * 24));
    const fechaFormateada = limite.toLocaleDateString("es-AR");

    if (diffDias < 0) {
        return `Vencida (${fechaFormateada})`;
    }
    if (diffDias === 0) {
        return `Vence hoy (${fechaFormateada})`;
    }
    if (diffDias === 1) {
        return `Vence mañana (${fechaFormateada})`;
    }

    return fechaFormateada;
}

/*Abre el modal de detalle de solo lectura con los datos de la tarea seleccionada*/
function abrirModalDetalleTarea(tareaId) {
    if (!tareaId || typeof estadoTablero === "undefined" || !Array.isArray(estadoTablero.columnas)) {
        return;
    }

    let tareaEncontrada = null;
    let columnaEncontrada = null;

    for (const columna of estadoTablero.columnas) {
        const tarea = (columna.tareas || []).find((t) => t._id === tareaId);
        if (tarea) {
            tareaEncontrada = tarea;
            columnaEncontrada = columna;
            break;
        }
    }

    if (!tareaEncontrada) {
        return;
    }

    if (detalleTareaTitulo) {
        detalleTareaTitulo.textContent = tareaEncontrada.titulo || "Sin título";
    }

    const descripcion = typeof tareaEncontrada.descripcion === "string"
        ? tareaEncontrada.descripcion.trim()
        : "";

    if (detalleTareaDescripcion) {
        detalleTareaDescripcion.textContent = descripcion || "Sin descripción.";
    }

    if (detalleTareaFecha) {
        detalleTareaFecha.textContent = formatearFechaDetalle(tareaEncontrada.fechaLimite);
    }

    if (detalleTareaPrioridad) {
        if (typeof renderizarIndicadorPrioridad === "function" && tareaEncontrada.prioridad) {
            detalleTareaPrioridad.innerHTML = renderizarIndicadorPrioridad(tareaEncontrada.prioridad);
        } else {
            detalleTareaPrioridad.textContent = tareaEncontrada.prioridad || "Sin prioridad";
        }
    }

    if (detalleTareaEtiqueta) {
        detalleTareaEtiqueta.textContent = tareaEncontrada.etiqueta || "Sin etiqueta";
    }

    if (detalleTareaEstado) {
        detalleTareaEstado.textContent = columnaEncontrada?.nombre || "Sin estado";
    }

    const instancia = obtenerInstanciaModalDetalle();
    if (instancia) {
        instancia.show();
    }
}