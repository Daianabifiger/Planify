// ================= VARIABLES =================
const PAGINA_RESULTADOS = "resultados.html";
const HTML_NAVBAR = `
  <nav class="navbar navbar-expand-lg bg-white shadow-sm fixed-top">
    <div class="container">
      <a class="navbar-brand fw-bold text-primary" href="index.html">Planify</a>
      <button class="navbar-toggler border-0" type="button" data-bs-toggle="collapse" data-bs-target="#menuPrincipal" aria-controls="menuPrincipal" aria-expanded="false" aria-label="Abrir menú">
        <span class="navbar-toggler-icon"></span>
      </button>

      <div class="collapse navbar-collapse" id="menuPrincipal">
        <form id="formBuscador" class="d-flex flex-grow-1 my-3 my-lg-0 mx-lg-4" role="search">
          <input id="inputBuscador" class="form-control rounded-pill px-3" type="search" required placeholder="Buscar en tableros, columnas y tareas" aria-label="Buscar">
        </form>
        <div class="d-flex align-items-center gap-2">
          <button type="button" class="btn btn-light rounded-pill" data-theme-toggle aria-pressed="false">Modo noche</button>
          <button id="botonCerrarSesion" type="button" class="btn btn-light rounded-pill">Cerrar sesión</button>
        </div>
      </div>
    </div>
  </nav>
`;

// ================= SELECTORES =================
const contenedorNavbar = document.querySelector("#navbar-container");
if (contenedorNavbar && !contenedorNavbar.querySelector("nav")) {
  contenedorNavbar.innerHTML = HTML_NAVBAR;
  if (typeof sincronizarTema === "function") sincronizarTema();
}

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

function actualizarBotonesNavbar() {
  const esOscuro = document.documentElement.getAttribute("data-bs-theme") === "dark";
  const botones = contenedorNavbar?.querySelectorAll("button[data-theme-toggle], #botonCerrarSesion") || [];

  botones.forEach((boton) => {
    boton.classList.toggle("btn-light", !esOscuro);
    boton.classList.toggle("btn-outline-light", esOscuro);
  });
}

// ================= EVENTOS =================
if (contenedorNavbar) {
  actualizarBotonesNavbar();
  contenedorNavbar.addEventListener("click", (evento) => {
    if (evento.target.closest("[data-theme-toggle]")) {
      setTimeout(actualizarBotonesNavbar, 0);
    }
  });
}

if (formBuscador) formBuscador.addEventListener("submit", buscar);
if (botonCerrarSesion) botonCerrarSesion.addEventListener("click", cerrarSesion);
if (inputBuscador) mostrarTextoBuscado();