import "bootstrap/dist/css/bootstrap.min.css";
import "./style.css";
import { initRouter, navigate } from "./router";
import { renderGarage } from "./views/GarageView";
import { renderWinners } from "./views/WinnersView";

function setupNav(): void {
  const navHtml = `
    <nav class="navbar navbar-expand-lg navbar-light">
      <div class="container-fluid">
        <a class="navbar-brand" href="/">Async Race</a>
        <div class="d-flex align-items-center">
          <ul class="nav nav-pills">
            <li class="nav-item">
              <a href="/garage" id="nav-garage" class="nav-link">Garage</a>
            </li>
            <li class="nav-item">
              <a href="/winners" id="nav-winners" class="nav-link">Winners</a>
            </li>
          </ul>
          <button id="dark-toggle" class="btn btn-outline-secondary btn-sm ms-3">☀️</button>
        </div>
      </div>
    </nav>
  `;

  document
    .getElementById("nav-container")!
    .insertAdjacentHTML("afterbegin", navHtml);
  document.getElementById("nav-garage")!.addEventListener("click", (e) => {
    e.preventDefault();
    navigate("garage");
  });
  document.getElementById("nav-winners")!.addEventListener("click", (e) => {
    e.preventDefault();
    navigate("winners");
  });
  const darkToggle = document.getElementById(
    "dark-toggle",
  ) as HTMLButtonElement;
  const isDark = sessionStorage.getItem("dark") === "true";
  if (isDark) {
    document.body.classList.add("dark-mode");
    darkToggle.textContent = "🌙";
  }
  darkToggle.addEventListener("click", () => {
    const dark = document.body.classList.toggle("dark-mode");
    sessionStorage.setItem("dark", dark.toString());
    darkToggle.textContent = dark ? "🌙" : "☀️";
    document
      .querySelector("#winners-table table")
      ?.classList.toggle("table-dark");
  });
}

function main(): void {
  setupNav();
  initRouter({ garage: renderGarage, winners: renderWinners });
}

main();
