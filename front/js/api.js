// ================= VARIABLES =================
const API_URL = "http://localhost:4000/api";

// ================= FUNCIONES =================
// Hace un pedido a la API mandando el token. Devuelve los datos o lanza un Error con un mensaje para mostrar.
async function pedirApi(ruta, opciones = {}) {
  let respuesta;
  try {
    respuesta = await fetch(`${API_URL}${ruta}`, {
      ...opciones,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${localStorage.getItem(CLAVE_TOKEN)}`,
        ...opciones.headers,
      },
    });
  } catch (error) {
    throw new Error("No se pudo conectar con el servidor. Probá de nuevo en un momento.");
  }

  // 401: falta el token. 403: el token es inválido o venció.
  if (respuesta.status === 401 || respuesta.status === 403) {
    cerrarSesion();
    throw new Error("Tu sesión venció. Volvé a iniciar sesión.");
  }

  const datos = await respuesta.json().catch(() => ({}));
  if (!respuesta.ok) {
    throw new Error(datos.mensaje || "Ocurrió un error. Probá de nuevo.");
  }
  return datos;
}