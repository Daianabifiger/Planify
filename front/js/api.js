// ================= VARIABLES =================
// URL base de la API del backend en desarrollo local
const API_URL = "http://localhost:4000/api";

// ================= FUNCIONES =================
// Hace un pedido a la API mandando el token. Devuelve los datos o lanza un Error con un mensaje para mostrar.
async function pedirApi(ruta, opciones = {}) {
  let respuesta;
  try {
    // Combina la URL base con la ruta recibida (ej.: "/tableros") y envía JSON + Bearer token
    respuesta = await fetch(`${API_URL}${ruta}`, {
      ...opciones,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${localStorage.getItem(CLAVE_TOKEN)}`,
        ...opciones.headers,
      },
    });
  } catch (error) {
    // Si fetch falla por caída del servidor o falta de red, lanza un error legible para el usuario
    throw new Error("No se pudo conectar con el servidor. Probá de nuevo en un momento.");
  }

  // 401: falta el token. 403: el token es inválido o venció.
  if (respuesta.status === 401 || respuesta.status === 403) {
    cerrarSesion();
    throw new Error("Tu sesión venció. Volvé a iniciar sesión.");
  }

  // Intenta leer el cuerpo JSON; si no hay JSON válido, usa un objeto vacío para no romper
  const datos = await respuesta.json().catch(() => ({}));
  if (!respuesta.ok) {
    // Si el backend devolvió un error (400, 404, 500, etc.), prioriza su mensaje si existe
    throw new Error(datos.mensaje || "Ocurrió un error. Probá de nuevo.");
  }
  // Devuelve los datos parseados cuando la respuesta fue exitosa
  return datos;
}