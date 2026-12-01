// ================= VARIABLES =================
const PAGINA_TABLERO = "tablero.html";
const ETIQUETAS_TIPO = { tablero: "Tablero", columna: "Columna", tarea: "Tarea" };

// Datos de prueba (en el paso 6 se reemplazan por la respuesta de la API)
const TABLEROS_DE_PRUEBA = [
  { _id: "1", nombre: "Casamiento Sofía & Lucas" },
  { _id: "2", nombre: "Cumpleaños de 15 - Valentina" },
  { _id: "3", nombre: "Fiesta de Egresados 5to Año" },
];
const COLUMNAS_DE_PRUEBA = [
  { _id: "c1", tableroId: "1", nombre: "Por confirmar" },
  { _id: "c2", tableroId: "1", nombre: "En gestión" },
  { _id: "c3", tableroId: "1", nombre: "Confirmado" },
  { _id: "c4", tableroId: "1", nombre: "Listo" },
  { _id: "c5", tableroId: "2", nombre: "Por confirmar" },
  { _id: "c6", tableroId: "3", nombre: "Por confirmar" },
];
const TAREAS_DE_PRUEBA = [
  { _id: "t1", columnaId: "c1", titulo: "Definir menú vegetariano y sin TACC", descripcion: "Confirmar cantidad exacta de platos especiales con el servicio de catering." },
  { _id: "t2", columnaId: "c2", titulo: "Visita técnica a Estancia Los Robles", descripcion: "Revisar iluminación del salón principal y plan B por lluvia." },
  { _id: "t3", columnaId: "c3", titulo: "Seña DJ y sonido principal", descripcion: "Contrato firmado y transferencia del 50% enviada." },
  { _id: "t4", columnaId: "c5", titulo: "Pedir presupuesto de barra de tragos", descripcion: "Consultar opciones sin alcohol para adolescentes." },
];

// ================= SELECTORES =================
const tituloResultados = document.querySelector("#tituloResultados");
const cantidadResultados = document.querySelector("#cantidadResultados");
const listaResultados = document.querySelector("#listaResultados");
const mensajeSinResultados = document.querySelector("#mensajeSinResultados");

// ================= FUNCIONES =================
function leerTextoBuscado() {
  return (new URLSearchParams(window.location.search).get("q") || "").trim();
}

function textoCantidad(cantidad) {
  return cantidad === 1 ? "1 resultado" : `${cantidad} resultados`;
}

// ---- Datos (en el paso 6 se reemplaza por un pedido a la API) ----
function pedirBusqueda(texto) {
  // GET /api/tareas/buscar?q=texto
  const buscado = normalizarTexto(texto);
  const coincide = (valor) => normalizarTexto(valor).includes(buscado);
  const resultados = [];

  TABLEROS_DE_PRUEBA.filter((tablero) => coincide(tablero.nombre)).forEach((tablero) => {
    resultados.push({ tipo: "tablero", titulo: tablero.nombre, tableroId: tablero._id, tableroNombre: tablero.nombre });
  });

  COLUMNAS_DE_PRUEBA.filter((columna) => coincide(columna.nombre)).forEach((columna) => {
    const tablero = TABLEROS_DE_PRUEBA.find((item) => item._id === columna.tableroId);
    resultados.push({ tipo: "columna", titulo: columna.nombre, tableroId: tablero._id, tableroNombre: tablero.nombre });
  });

  TAREAS_DE_PRUEBA.filter((tarea) => coincide(tarea.titulo) || coincide(tarea.descripcion)).forEach((tarea) => {
    const columna = COLUMNAS_DE_PRUEBA.find((item) => item._id === tarea.columnaId);
    const tablero = TABLEROS_DE_PRUEBA.find((item) => item._id === columna.tableroId);
    resultados.push({ tipo: "tarea", titulo: tarea.titulo, tableroId: tablero._id, tableroNombre: tablero.nombre, columnaNombre: columna.nombre });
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

function iniciarBusqueda() {
  const texto = leerTextoBuscado();

  if (texto === "") {
    tituloResultados.textContent = "Buscar";
    mostrarMensaje("Escribí una palabra en el buscador de arriba para encontrar tableros, columnas y tareas.");
    return;
  }

  mostrarResultados(texto, pedirBusqueda(texto));
}

// ================= EVENTOS =================
iniciarBusqueda();
