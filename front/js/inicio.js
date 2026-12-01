// ================= VARIABLES =================
const PAGINA_TABLERO = "tablero.html";
const IMAGENES_PREDETERMINADAS = {
  casamiento: "img/casamiento.svg",
  cumpleanos: "img/cumpleanos.svg",
  egreso: "img/egreso.svg",
  otro: "img/otro.svg",
};
const TABLEROS_DE_PRUEBA = [
  { _id: "1", nombre: "Casamiento Sofía & Lucas", color: "casamiento.jpg", destacado: true, cantidadTareas: 5 },
  { _id: "2", nombre: "Cumpleaños de 15 - Valentina", color: "cumpleanos.jpg", destacado: false, cantidadTareas: 3 },
  { _id: "3", nombre: "Fiesta de Egresados 5to Año", color: "egreso.jpg", destacado: true, cantidadTareas: 1 },
];
let tableros = [];
let tableroSeleccionado = null;

// ================= SELECTORES =================
const listaTableros = document.querySelector("#listaTableros");
const mensajeVacio = document.querySelector("#mensajeVacio");
const seccionDestacados = document.querySelector("#seccionDestacados");
const listaDestacados = document.querySelector("#listaDestacados");

const elementoModalCrear = document.querySelector("#modalCrear");
const formCrear = document.querySelector("#formCrear");
const radiosTipo = document.querySelectorAll('input[name="tipoEvento"]');
const imagenPrevia = document.querySelector("#imagenPrevia");
const tituloNuevo = document.querySelector("#tituloNuevo");
const checkDestacado = document.querySelector("#checkDestacado");

const elementoModalRenombrar = document.querySelector("#modalRenombrar");
const formRenombrar = document.querySelector("#formRenombrar");
const nombreEditado = document.querySelector("#nombreEditado");

const elementoModalEliminar = document.querySelector("#modalEliminar");
const nombreAEliminar = document.querySelector("#nombreAEliminar");
const botonConfirmarEliminar = document.querySelector("#botonConfirmarEliminar");

const modalCrear = new bootstrap.Modal(elementoModalCrear);
const modalRenombrar = new bootstrap.Modal(elementoModalRenombrar);
const modalEliminar = new bootstrap.Modal(elementoModalEliminar);

// ================= FUNCIONES =================
// ---- Utilidades ----
// En la base, el campo "color" guarda el nombre de la imagen (ej: "casamiento.jpg")
function obtenerImagen(color) {
  const nombreBase = normalizarTexto(color).replace(/\.[^.]+$/, "");
  return IMAGENES_PREDETERMINADAS[nombreBase] || IMAGENES_PREDETERMINADAS.otro;
}

function textoTareas(cantidad) {
  return cantidad === 1 ? "1 tarea" : `${cantidad} tareas`;
}

function buscarTablero(id) {
  return tableros.find((tablero) => tablero._id === id);
}

// ---- Datos (en el paso 6 se reemplazan por pedidos a la API) ----
function cargarTableros() {
  // GET /api/tableros
  tableros = TABLEROS_DE_PRUEBA;
  mostrarTableros();
}

function crearTablero(datos) {
  // POST /api/tableros
  tableros.push({ _id: String(Date.now()), cantidadTareas: 0, ...datos });
}

function actualizarTablero(id, cambios) {
  // PUT /api/tableros/:id
  Object.assign(buscarTablero(id), cambios);
}

function eliminarTablero(id) {
  // DELETE /api/tableros/:id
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
    crearOpcionMenu("Renombrar", "renombrar", tablero._id, ""),
    crearOpcionMenu(textoDestacado, "destacar", tablero._id, ""),
    crearSeparadorMenu(),
    crearOpcionMenu("Eliminar", "eliminar", tablero._id, "text-danger")
  );

  menu.append(botonMenu, opciones);
  return menu;
}

function crearInsignia() {
  const insignia = crearElemento("span", "badge rounded-pill text-bg-light");
  insignia.append(crearElemento("i", "bi bi-star-fill text-warning"), " Destacado");
  return insignia;
}

function crearTarjeta(tablero, mostrarInsignia) {
  const columna = crearElemento("div", "col-12 col-md-6 col-lg-4");
  const tarjeta = crearElemento("div", "card h-100 border-0 rounded-4 shadow-sm");

  const contenedorImagen = crearElemento("div", "ratio ratio-21x9 rounded-top-4 overflow-hidden");
  const imagen = crearElemento("img", "object-fit-cover");
  imagen.src = obtenerImagen(tablero.color);
  imagen.alt = "";
  contenedorImagen.append(imagen);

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

  listaTableros.replaceChildren(...tableros.map((tablero) => crearTarjeta(tablero, true)));
  listaDestacados.replaceChildren(...destacados.map((tablero) => crearTarjeta(tablero, false)));

  mensajeVacio.classList.toggle("d-none", tableros.length > 0);
  seccionDestacados.classList.toggle("d-none", destacados.length === 0);
}

// ---- Crear tablero ----
function actualizarImagenPrevia() {
  const tipoElegido = document.querySelector('input[name="tipoEvento"]:checked');
  imagenPrevia.src = obtenerImagen(tipoElegido.value);
}

function limpiarFormCrear() {
  formCrear.reset();
  formCrear.classList.remove("was-validated");
  actualizarImagenPrevia();
}

function enviarFormCrear(evento) {
  evento.preventDefault();
  tituloNuevo.value = tituloNuevo.value.trim();
  formCrear.classList.add("was-validated");
  if (!formCrear.checkValidity()) return;

  const tipoElegido = document.querySelector('input[name="tipoEvento"]:checked');
  crearTablero({
    nombre: tituloNuevo.value,
    color: tipoElegido.value,
    destacado: checkDestacado.checked,
  });
  mostrarTableros();
  modalCrear.hide();
}

// ---- Renombrar tablero ----
function abrirRenombrar(tablero) {
  nombreEditado.value = tablero.nombre;
  formRenombrar.classList.remove("was-validated");
  modalRenombrar.show();
}

function enviarFormRenombrar(evento) {
  evento.preventDefault();
  nombreEditado.value = nombreEditado.value.trim();
  formRenombrar.classList.add("was-validated");
  if (!formRenombrar.checkValidity()) return;

  actualizarTablero(tableroSeleccionado._id, { nombre: nombreEditado.value });
  mostrarTableros();
  modalRenombrar.hide();
}

// ---- Destacar y eliminar ----
function alternarDestacado(tablero) {
  actualizarTablero(tablero._id, { destacado: !tablero.destacado });
  mostrarTableros();
}

function abrirEliminar(tablero) {
  nombreAEliminar.textContent = tablero.nombre;
  modalEliminar.show();
}

function confirmarEliminar() {
  eliminarTablero(tableroSeleccionado._id);
  mostrarTableros();
  modalEliminar.hide();
}

// ---- Acciones del menú de cada tarjeta ----
function manejarAccionTarjeta(evento) {
  const boton = evento.target.closest("[data-accion]");
  if (!boton) return;

  tableroSeleccionado = buscarTablero(boton.dataset.id);
  if (!tableroSeleccionado) return;

  if (boton.dataset.accion === "renombrar") abrirRenombrar(tableroSeleccionado);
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

formRenombrar.addEventListener("submit", enviarFormRenombrar);
elementoModalRenombrar.addEventListener("shown.bs.modal", () => nombreEditado.focus());

botonConfirmarEliminar.addEventListener("click", confirmarEliminar);

cargarTableros();