const CLAVE_TEMA = "planify-theme";
const temaGuardado = localStorage.getItem(CLAVE_TEMA);
const temaInicial = temaGuardado === "dark" ? "dark" : "light";

function aplicarTema(tema) {
  document.documentElement.setAttribute("data-bs-theme", tema);
  localStorage.setItem(CLAVE_TEMA, tema);

  document.querySelectorAll("[data-theme-toggle]").forEach((boton) => {
    boton.textContent = tema === "dark" ? "Modo claro" : "Modo noche";
    boton.setAttribute("aria-pressed", String(tema === "dark"));
  });
}

aplicarTema(temaInicial);

document.querySelectorAll("[data-theme-toggle]").forEach((boton) => {
  boton.addEventListener("click", () => {
    const temaActual = document.documentElement.getAttribute("data-bs-theme");
    aplicarTema(temaActual === "dark" ? "light" : "dark");
  });
});
