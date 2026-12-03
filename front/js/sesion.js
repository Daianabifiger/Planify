// Clave con la que se guarda el token de autenticación en el almacenamiento del navegador  
const CLAVE_TOKEN = "planify_token";
// Ruta de la pantalla de inicio de sesión a la que se redirige si no hay sesión
const PAGINA_LOGIN = "login.html";

// Verifica si existe un token guardado en localStorage
function haySesion() {
  return localStorage.getItem(CLAVE_TOKEN) !== null;
}

function irALogin() {
  window.location.replace(PAGINA_LOGIN);
}

// Borra el token y posibles claves antiguas en localStorage y sessionStorage, y envía al login
function cerrarSesion() {
  localStorage.removeItem(CLAVE_TOKEN);
  localStorage.removeItem("token");
  sessionStorage.removeItem(CLAVE_TOKEN);
  sessionStorage.removeItem("token");
  irALogin();
}

// Comprueba si hay sesión activa. Si no la hay, dirige al usuario hacia el login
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