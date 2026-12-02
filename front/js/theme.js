const CLAVE_TEMA = "planify-theme";

function obtenerTemaGuardado() {
  return localStorage.getItem(CLAVE_TEMA) === "dark" ? "dark" : "light";
}

function aplicarTema(tema) {
  const temaValido = tema === "dark" ? "dark" : "light";
  document.documentElement.setAttribute("data-bs-theme", temaValido);
  localStorage.setItem(CLAVE_TEMA, temaValido);

  document.querySelectorAll("[data-theme-toggle]").forEach((boton) => {
    boton.textContent = temaValido === "dark" ? "Modo claro" : "Modo noche";
    boton.setAttribute("aria-pressed", String(temaValido === "dark"));
  });
}

function sincronizarTema() {
  aplicarTema(obtenerTemaGuardado());

  document.querySelectorAll("[data-theme-toggle]").forEach((boton) => {
    if (boton.dataset.themeBound === "true") return;
    boton.dataset.themeBound = "true";

    boton.addEventListener("click", () => {
      const temaActual = document.documentElement.getAttribute("data-bs-theme");
      aplicarTema(temaActual === "dark" ? "light" : "dark");
    });
  });
}

sincronizarTema();