// ================= VARIABLES =================
const CLAVE_TOKEN = "planify_token";
const PAGINA_LOGIN = "login.html";

// ================= FUNCIONES =================
function haySesion() {
  return localStorage.getItem(CLAVE_TOKEN) !== null;
}

function irALogin() {
  window.location.href = PAGINA_LOGIN;
}

function cerrarSesion() {
  localStorage.removeItem(CLAVE_TOKEN);
  irALogin();
}

function protegerPagina() {
  if (!haySesion()) irALogin();
}

// ================= EVENTOS =================
protegerPagina();
