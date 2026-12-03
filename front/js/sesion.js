// ================= VARIABLES =================
const CLAVE_TOKEN = "planify_token";
const PAGINA_LOGIN = "login.html";

// ================= FUNCIONES =================
function haySesion() {
  return localStorage.getItem(CLAVE_TOKEN) !== null;
}

function irALogin() {
  window.location.replace(PAGINA_LOGIN);
}

function cerrarSesion() {
  localStorage.removeItem(CLAVE_TOKEN);
  localStorage.removeItem("token");
  sessionStorage.removeItem(CLAVE_TOKEN);
  sessionStorage.removeItem("token");
  irALogin();
}

function protegerPagina() {
  if (!haySesion()) irALogin();
}

// ================= EVENTOS =================
protegerPagina();

window.addEventListener("pageshow", () => {
  protegerPagina();
});

document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "visible") {
    protegerPagina();
  }
});