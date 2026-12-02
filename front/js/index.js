// ================= VARIABLES =================
const PAGINA_TABLERO = "tablero.html";
const COLOR_DEFECTO_TABLERO = "#4f46e5";
const IMAGENES_PREDETERMINADAS = {
  casamiento: "img/casamiento.jpg",
  cumpleanos: "img/cumpleanos.jpg",
  egreso: "img/egreso.jpg",
};
let tableros = [];
let tableroSeleccionado = null;

// ================= SELECTORES =================
const listaTableros = document.querySelector("#listaTableros");
const mensajeVacio = document.querySelector("#mensajeVacio");
const seccionDestacados = document.querySelector("#seccionDestacados");
const listaDestacados = document.querySelector("#listaDestacados");
const indicadorCarga = document.querySelector("#indicadorCarga");
const alertaError = document.querySelector("#alertaError");

const elementoModalCrear = document.querySelector("#modalCrear");
const formCrear = document.querySelector("#formCrear");
const radiosTipo = document.querySelectorAll('input[name="tipoEvento"]');
const imagenPrevia = document.querySelector("#imagenPrevia");
const tituloNuevo = document.querySelector("#tituloNuevo");
const checkDestacado = document.querySelector("#checkDestacado");
const botonCrear = document.querySelector("#botonCrear");
const errorCrear = document.querySelector("#errorCrear");

const elementoModalRenombrar = document.querySelector("#modalRenombrar");
const formRenombrar = document.querySelector("#formRenombrar");
const nombreEditado = document.querySelector("#nombreEditado");
const radiosTipoEditar = document.querySelectorAll('input[name="tipoEventoEditar"]');
const imagenPreviaEditar = document.querySelector("#imagenPreviaEditar");
const botonGuardarNombre = document.querySelector("#botonGuardarNombre");
const errorRenombrar = document.querySelector("#errorRenombrar");

const elementoModalEliminar = document.querySelector("#modalEliminar");
const nombreAEliminar = document.querySelector("#nombreAEliminar");
const botonConfirmarEliminar = document.querySelector("#botonConfirmarEliminar");
const errorEliminar = document.querySelector("#errorEliminar");

const modalCrear = new bootstrap.Modal(elementoModalCrear);
const modalRenombrar = new bootstrap.Modal(elementoModalRenombrar);
const modalEliminar = new bootstrap.Modal(elementoModalEliminar);

// ================= FUNCIONES =================
// ---- Utilidades ----
// En la base, el campo "color" guarda el tipo/nombre de imagen (ej: "casamiento.jpg") o el color por defecto
function obtenerImagen(color) {
  if (!color || typeof color !== "string") return null;
  const nombreBase = normalizarTexto(color).replace(/\.[^.]+$/, "");
  if (!nombreBase || nombreBase === "sin_imagen" || nombreBase === "ninguna") {
    return null;
  }
  return IMAGENES_PREDETERMINADAS[nombreBase] || null;
}

function obtenerTipoDesdeColor(color) {
  if (!color || typeof color !== "string") return "sin_imagen";
  const nombreBase = normalizarTexto(color).replace(/\.[^.]+$/, "");
  if (IMAGENES_PREDETERMINADAS[nombreBase]) {
    return nombreBase;
  }
  return "sin_imagen";
}

function obtenerColorTablero(tablero) {
  if (typeof tablero?.color === "string" && tablero.color.trim().startsWith("#")) {
    return tablero.color.trim();
  }
  return COLOR_DEFECTO_TABLERO;
}

function textoTareas(cantidad) {
  return cantidad === 1 ? "1 tarea" : `${cantidad} tareas`;
}

function buscarTablero(id) {
  return tableros.find((tablero) => tablero._id === id);
}

function mostrarCarga(cargando) {
  indicadorCarga.classList.toggle("d-none", !cargando);
}

function mostrarError(elemento, mensaje) {
  elemento.textContent = mensaje;
  elemento.classList.remove("d-none");
}

function ocultarError(elemento) {
  elemento.classList.add("d-none");
}

function actualizarVistaPrevia(elementoImagen, valorTipo) {
  if (!elementoImagen) return;
  const rutaImagen = obtenerImagen(valorTipo);

  if (rutaImagen) {
    elementoImagen.src = rutaImagen;
    elementoImagen.classList.remove("d-none");
  } else {
    elementoImagen.removeAttribute("src");
    elementoImagen.classList.add("d-none");
  }

  if (elementoImagen.parentElement) {
    elementoImagen.parentElement.style.backgroundColor = COLOR_DEFECTO_TABLERO;
  }
}

// ---- Datos (pedidos a la API) ----
async function cargarTableros() {
  ocultarError(alertaError);
  mostrarCarga(true);
  try {
    tableros = await pedirApi("/tableros");
    mostrarTableros();
  } catch (error) {
    mostrarError(alertaError, error.message);
  } finally {
    mostrarCarga(false);
  }
}

async function crearTablero(datos) {
  const nuevo = await pedirApi("/tableros", { method: "POST", body: JSON.stringify(datos) });
  tableros.unshift({ cantidadTareas: 0, ...nuevo });
}

async function actualizarTablero(id, cambios) {
  const actualizado = await pedirApi(`/tableros/${id}`, { method: "PUT", body: JSON.stringify(cambios) });
  Object.assign(buscarTablero(id), actualizado);
}

async function eliminarTablero(id) {
  await pedirApi(`/tableros/${id}`, { method: "DELETE" });
  tableros = tableros.filter((tablero) => tablero._id !== id);
}

// ---- Pantalla ----
function crearOpcionMenu(texto, accion, id, clases) {
  const item = document.createElement("li");
  const boton = crearElemento("button", `dropdown-item ${clases}`.trim(), texto);
  boton.type = "button";
  boton.dataset.accion = accion;
  boton.dataset.id = id;
  item.append(boton);
  return item;
}

function crearSeparadorMenu() {
  const item = document.createElement("li");
  item.append(crearElemento("hr", "dropdown-divider"));
  return item;
}

function crearMenuTarjeta(tablero) {
  const textoDestacado = tablero.destacado ? "Quitar de destacados" : "Marcar como destacado";
  const menu = crearElemento("div", "dropdown position-absolute top-0 end-0 m-2 z-2");

  const botonMenu = crearElemento("button", "btn btn-light btn-sm rounded-circle");
  botonMenu.type = "button";
  botonMenu.dataset.bsToggle = "dropdown";
  botonMenu.setAttribute("aria-expanded", "false");
  botonMenu.setAttribute("aria-label", `Opciones de ${tablero.nombre}`);
  botonMenu.append(crearElemento("i", "bi bi-three-dots"));

  const opciones = crearElemento("ul", "dropdown-menu dropdown-menu-end border-0 shadow rounded-4");
  opciones.append(
    crearOpcionMenu("Editar", "editar", tablero._id, ""),
    crearOpcionMenu(textoDestacado, "destacar", tablero._id, ""),
    crearSeparadorMenu(),
    crearOpcionMenu("Eliminar", "eliminar", tablero._id, "text-danger")
  );

  menu.append(botonMenu, opciones);
  return menu;
}

function crearInsignia() {
  const insignia = crearElemento("span", "badge rounded-pill badge-prioridad-otra");
  insignia.append(crearElemento("i", "bi bi-star-fill text-warning me-1"), "Destacado");
  return insignia;
}

function crearTarjeta(tablero, mostrarInsignia) {
  const colorTablero = obtenerColorTablero(tablero);
  const columna = crearElemento("div", "col-12 col-md-6 col-lg-4");
  const tarjeta = crearElemento("div", "card h-100 border-0 rounded-4 shadow-sm overflow-hidden");

  const contenedorImagen = crearElemento("div", "ratio ratio-21x9 rounded-top-4 overflow-hidden");
  contenedorImagen.style.backgroundColor = colorTablero;

  const rutaImagen = obtenerImagen(tablero.color);
  if (rutaImagen) {
    const imagen = crearElemento("img", "object-fit-cover");
    imagen.src = rutaImagen;
    imagen.alt = "";
    contenedorImagen.append(imagen);
  }

  const cuerpo = crearElemento("div", "card-body");
  const titulo = crearElemento("h3", "h5 card-title mb-1");
  const enlace = crearElemento("a", "stretched-link text-decoration-none text-reset", tablero.nombre);
  enlace.href = `${PAGINA_TABLERO}?id=${encodeURIComponent(tablero._id)}`;
  titulo.append(enlace);
  cuerpo.append(titulo, crearElemento("p", "text-secondary mb-2", textoTareas(tablero.cantidadTareas)));
  if (mostrarInsignia && tablero.destacado) cuerpo.append(crearInsignia());

  tarjeta.append(contenedorImagen, crearMenuTarjeta(tablero), cuerpo);
  columna.append(tarjeta);
  return columna;
}

function mostrarTableros() {
  const destacados = tableros.filter((tablero) => tablero.destacado);
  const hayDestacados = destacados.length > 0;

  if (hayDestacados) {
    listaDestacados.replaceChildren(...destacados.map((tablero) => crearTarjeta(tablero, true)));
  } else {
    listaDestacados.replaceChildren();
  }

  listaTableros.replaceChildren(...tableros.map((tablero) => crearTarjeta(tablero, true)));

  mensajeVacio.classList.toggle("d-none", tableros.length > 0);
  seccionDestacados.classList.toggle("d-none", !hayDestacados);
}

// ---- Crear tablero ----
function actualizarImagenPrevia() {
  const tipoElegido = document.querySelector('input[name="tipoEvento"]:checked');
  actualizarVistaPrevia(imagenPrevia, tipoElegido ? tipoElegido.value : "");
}

function limpiarFormCrear() {
  formCrear.reset();
  formCrear.classList.remove("was-validated");
  ocultarError(errorCrear);
  actualizarImagenPrevia();
}

async function enviarFormCrear(evento) {
  evento.preventDefault();
  tituloNuevo.value = tituloNuevo.value.trim();
  formCrear.classList.add("was-validated");
  if (!formCrear.checkValidity()) return;

  ocultarError(errorCrear);
  botonCrear.disabled = true;
  try {
    const tipoElegido = document.querySelector('input[name="tipoEvento"]:checked');
    const valorTipo = tipoElegido ? tipoElegido.value : "";
    const sinImagen = !obtenerImagen(valorTipo);

    await crearTablero({
      nombre: tituloNuevo.value,
      color: sinImagen ? COLOR_DEFECTO_TABLERO : valorTipo,
      destacado: checkDestacado.checked,
    });
    mostrarTableros();
    modalCrear.hide();
  } catch (error) {
    mostrarError(errorCrear, error.message);
  } finally {
    botonCrear.disabled = false;
  }
}

// ---- Editar tablero (nombre y tipo de evento) ----
function actualizarImagenPreviaEditar() {
  const tipoElegido = document.querySelector('input[name="tipoEventoEditar"]:checked');
  actualizarVistaPrevia(imagenPreviaEditar, tipoElegido ? tipoElegido.value : "");
}

function abrirEditar(tablero) {
  nombreEditado.value = tablero.nombre;
  formRenombrar.classList.remove("was-validated");
  ocultarError(errorRenombrar);

  const tipoActual = obtenerTipoDesdeColor(tablero.color);
  radiosTipoEditar.forEach((radio) => {
    radio.checked = radio.value === tipoActual;
  });
  actualizarImagenPreviaEditar();

  modalRenombrar.show();
}

async function enviarFormEditar(evento) {
  evento.preventDefault();
  nombreEditado.value = nombreEditado.value.trim();
  formRenombrar.classList.add("was-validated");
  if (!formRenombrar.checkValidity()) return;

  ocultarError(errorRenombrar);
  botonGuardarNombre.disabled = true;
  try {
    const tipoElegido = document.querySelector('input[name="tipoEventoEditar"]:checked');
    const valorTipo = tipoElegido ? tipoElegido.value : "";
    const sinImagen = !obtenerImagen(valorTipo);

    await actualizarTablero(tableroSeleccionado._id, {
      nombre: nombreEditado.value,
      color: sinImagen ? COLOR_DEFECTO_TABLERO : valorTipo,
    });
    mostrarTableros();
    modalRenombrar.hide();
  } catch (error) {
    mostrarError(errorRenombrar, error.message);
  } finally {
    botonGuardarNombre.disabled = false;
  }
}

// ---- Destacar y eliminar ----
async function alternarDestacado(tablero) {
  ocultarError(alertaError);
  try {
    await actualizarTablero(tablero._id, { destacado: !tablero.destacado });
    mostrarTableros();
  } catch (error) {
    mostrarError(alertaError, error.message);
  }
}

function abrirEliminar(tablero) {
  nombreAEliminar.textContent = tablero.nombre;
  ocultarError(errorEliminar);
  modalEliminar.show();
}

async function confirmarEliminar() {
  ocultarError(errorEliminar);
  botonConfirmarEliminar.disabled = true;
  try {
    await eliminarTablero(tableroSeleccionado._id);
    mostrarTableros();
    modalEliminar.hide();
  } catch (error) {
    mostrarError(errorEliminar, error.message);
  } finally {
    botonConfirmarEliminar.disabled = false;
  }
}

// ---- Acciones del menú de cada tarjeta ----
function manejarAccionTarjeta(evento) {
  const boton = evento.target.closest("[data-accion]");
  if (!boton) return;

  tableroSeleccionado = buscarTablero(boton.dataset.id);
  if (!tableroSeleccionado) return;

  if (boton.dataset.accion === "editar") abrirEditar(tableroSeleccionado);
  if (boton.dataset.accion === "destacar") alternarDestacado(tableroSeleccionado);
  if (boton.dataset.accion === "eliminar") abrirEliminar(tableroSeleccionado);
}

// ================= EVENTOS =================
listaTableros.addEventListener("click", manejarAccionTarjeta);
listaDestacados.addEventListener("click", manejarAccionTarjeta);

radiosTipo.forEach((radio) => radio.addEventListener("change", actualizarImagenPrevia));
formCrear.addEventListener("submit", enviarFormCrear);
elementoModalCrear.addEventListener("shown.bs.modal", () => tituloNuevo.focus());
elementoModalCrear.addEventListener("hidden.bs.modal", limpiarFormCrear);

radiosTipoEditar.forEach((radio) => radio.addEventListener("change", actualizarImagenPreviaEditar));
formRenombrar.addEventListener("submit", enviarFormEditar);
elementoModalRenombrar.addEventListener("shown.bs.modal", () => nombreEditado.focus());

botonConfirmarEliminar.addEventListener("click", confirmarEliminar);

cargarTableros();