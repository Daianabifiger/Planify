// ================= VARIABLES =================
const PAGINA_RESULTADOS = "resultados.html";

// ================= SELECTORES =================
const formBuscador = document.querySelector("#formBuscador");
const inputBuscador = document.querySelector("#inputBuscador");
const botonCerrarSesion = document.querySelector("#botonCerrarSesion");

// ================= FUNCIONES =================
// ---- Funciones compartidas por todas las pantallas ----
function crearElemento(etiqueta, clases = "", texto = "") {
  const elemento = document.createElement(etiqueta);
  if (clases) elemento.className = clases;
  if (texto) elemento.textContent = texto;
  return elemento;
}

function normalizarTexto(texto) {
  return String(texto || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

// ---- Barra superior ----
function buscar(evento) {
  evento.preventDefault();
  const texto = inputBuscador.value.trim();
  if (texto === "") return;
  window.location.href = `${PAGINA_RESULTADOS}?q=${encodeURIComponent(texto)}`;
}

function mostrarTextoBuscado() {
  const texto = new URLSearchParams(window.location.search).get("q");
  if (texto) inputBuscador.value = texto;
}

// ================= EVENTOS =================
formBuscador.addEventListener("submit", buscar);
botonCerrarSesion.addEventListener("click", cerrarSesion);
mostrarTextoBuscado();