// ================= VARIABLES =================
const API_URL = "http://localhost:4000";
const USAR_DATOS_DE_PRUEBA = true; // pasar a false cuando el back esté listo
const CLAVE_TOKEN = "planify_token";
const PAGINA_INICIO = "inicio.html";
const USUARIO_DE_PRUEBA = { email: "admin@planify.com", password: "admin1234" };

// ================= SELECTORES =================
const formulario = document.querySelector("#formLogin");
const inputEmail = document.querySelector("#email");
const inputPassword = document.querySelector("#password");
const alertaError = document.querySelector("#alertaError");
const botonEntrar = document.querySelector("#botonEntrar");
const spinner = document.querySelector("#spinner");

// ================= FUNCIONES =================
function mostrarError(mensaje) {
  alertaError.textContent = mensaje;
  alertaError.classList.remove("d-none");
}

function ocultarError() {
  alertaError.classList.add("d-none");
}

function mostrarCarga(cargando) {
  botonEntrar.disabled = cargando;
  spinner.classList.toggle("d-none", !cargando);
}

function haySesion() {
  return localStorage.getItem(CLAVE_TOKEN) !== null;
}

function guardarSesion(token) {
  localStorage.setItem(CLAVE_TOKEN, token);
}

function irAInicio() {
  window.location.href = PAGINA_INICIO;
}

function esperar(milisegundos) {
  return new Promise((resolver) => setTimeout(resolver, milisegundos));
}

async function pedirLoginDePrueba(email, password) {
  await esperar(500);
  if (email !== USUARIO_DE_PRUEBA.email || password !== USUARIO_DE_PRUEBA.password) {
    throw new Error("Email o contraseña incorrectos.");
  }
  return "token-de-prueba";
}

async function pedirLoginAlBack(email, password) {
  const respuesta = await fetch(`${API_URL}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  const datos = await respuesta.json().catch(() => ({}));
  if (!respuesta.ok) {
    throw new Error(datos.mensaje || datos.error || "Email o contraseña incorrectos.");
  }
  return datos.token;
}

async function iniciarSesion(evento) {
  evento.preventDefault();
  ocultarError();
  formulario.classList.add("was-validated");
  if (!formulario.checkValidity()) return;

  mostrarCarga(true);
  try {
    const email = inputEmail.value.trim();
    const password = inputPassword.value;
    const token = USAR_DATOS_DE_PRUEBA
      ? await pedirLoginDePrueba(email, password)
      : await pedirLoginAlBack(email, password);
    guardarSesion(token);
    irAInicio();
  } catch (error) {
    const sinConexion = error instanceof TypeError;
    mostrarError(sinConexion ? "No se pudo conectar con el servidor. Probá de nuevo en un momento." : error.message);
    mostrarCarga(false);
  }
}

function revisarSesion() {
  if (haySesion()) irAInicio();
}

// ================= EVENTOS =================
formulario.addEventListener("submit", iniciarSesion);
inputEmail.addEventListener("input", ocultarError);
inputPassword.addEventListener("input", ocultarError);
revisarSesion(); // el script se carga con defer, así que el HTML ya está listo