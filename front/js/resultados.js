// ================= VARIABLES =================
const PAGINA_TABLERO = "tablero.html";
const ETIQUETAS_TIPO = { tablero: "Tablero", columna: "Columna", tarea: "Tarea" };

// ================= SELECTORES =================
const tituloResultados = document.querySelector("#tituloResultados");
const cantidadResultados = document.querySelector("#cantidadResultados");
const listaResultados = document.querySelector("#listaResultados");
const mensajeSinResultados = document.querySelector("#mensajeSinResultados");
const indicadorCarga = document.querySelector("#indicadorCarga");
const alertaError = document.querySelector("#alertaError");

// ================= FUNCIONES =================
function leerTextoBuscado() {
  return (new URLSearchParams(window.location.search).get("q") || "").trim();
}

function textoCantidad(cantidad) {
  return cantidad === 1 ? "1 resultado" : `${cantidad} resultados`;
}

// ---- Datos (pedidos a la API) ----
// Las tareas se buscan en GET /api/tareas/buscar; los tableros y las columnas se filtran acá
async function pedirBusqueda(texto) {
  const buscado = normalizarTexto(texto);
  const coincide = (valor) => normalizarTexto(valor).includes(buscado);

  const [tareas, tableros] = await Promise.all([
    pedirApi(`/tareas/buscar?q=${encodeURIComponent(texto)}`),
    pedirApi("/tableros"),
  ]);
  const columnasPorTablero = await Promise.all(
    tableros.map((tablero) => pedirApi(`/tableros/${tablero._id}/columnas`))
  );

  const resultados = [];

  tableros.filter((tablero) => coincide(tablero.nombre)).forEach((tablero) => {
    resultados.push({ tipo: "tablero", titulo: tablero.nombre, tableroId: tablero._id, tableroNombre: tablero.nombre });
  });

  tableros.forEach((tablero, indice) => {
    columnasPorTablero[indice].filter((columna) => coincide(columna.nombre)).forEach((columna) => {
      resultados.push({ tipo: "columna", titulo: columna.nombre, tableroId: tablero._id, tableroNombre: tablero.nombre });
    });
  });

  tareas.forEach((tarea) => {
    resultados.push({
      tipo: "tarea",
      titulo: tarea.titulo,
      tableroId: tarea.tablero._id,
      tableroNombre: tarea.tablero.nombre,
      columnaNombre: tarea.columna.nombre,
    });
  });

  return resultados;
}

// ---- Pantalla ----
function textoDetalle(resultado) {
  if (resultado.tipo === "tarea") return `Tablero: ${resultado.tableroNombre} · Columna: ${resultado.columnaNombre}`;
  if (resultado.tipo === "columna") return `Tablero: ${resultado.tableroNombre}`;
  return "Ir al tablero";
}

function crearItemResultado(resultado) {
  const item = crearElemento("a", "list-group-item list-group-item-action d-flex justify-content-between align-items-start gap-3 py-3");
  item.href = `${PAGINA_TABLERO}?id=${encodeURIComponent(resultado.tableroId)}`;

  const textos = crearElemento("div");
  textos.append(
    crearElemento("div", "fw-semibold", resultado.titulo),
    crearElemento("div", "small text-secondary", textoDetalle(resultado))
  );

  item.append(textos, crearElemento("span", "badge rounded-pill text-bg-light", ETIQUETAS_TIPO[resultado.tipo]));
  return item;
}

function mostrarMensaje(mensaje) {
  mensajeSinResultados.textContent = mensaje;
  mensajeSinResultados.classList.remove("d-none");
}

function mostrarResultados(texto, resultados) {
  tituloResultados.textContent = `Resultados para «${texto}»`;
  cantidadResultados.textContent = textoCantidad(resultados.length);
  listaResultados.replaceChildren(...resultados.map(crearItemResultado));

  if (resultados.length === 0) {
    mostrarMensaje(`No encontramos nada para «${texto}». Probá con otra palabra.`);
  }
}

async function iniciarBusqueda() {
  const texto = leerTextoBuscado();

  if (texto === "") {
    tituloResultados.textContent = "Buscar";
    mostrarMensaje("Escribí una palabra en el buscador de arriba para encontrar tableros, columnas y tareas.");
    return;
  }

  tituloResultados.textContent = `Buscando «${texto}»...`;
  indicadorCarga.classList.remove("d-none");
  try {
    mostrarResultados(texto, await pedirBusqueda(texto));
  } catch (error) {
    tituloResultados.textContent = `Resultados para «${texto}»`;
    alertaError.textContent = error.message;
    alertaError.classList.remove("d-none");
  } finally {
    indicadorCarga.classList.add("d-none");
  }
}

// ================= EVENTOS =================
iniciarBusqueda();