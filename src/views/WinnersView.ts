import { getWinners, getCar } from "../api";
import { carIcon } from "../components/CarIcon";
import { pageHeader } from "../components/PageHeader";

const WINNERS_PAGE_KEY = "winnersPage";
const SORT_KEY = "winnersSort";
const ORDER_KEY = "winnersOrder";

export function renderWinners(): void {
  const root = document.getElementById("view");
  if (!root) return;

  root.innerHTML = `
    ${pageHeader("Winners")}
    <div class="d-flex align-items-center mb-3">
      <label class="me-3">Sort:
        <select id="sort-select" class="form-select form-select-sm">
          <option value="wins" selected>Wins</option>
          <option value="time">Best Time</option>
        </select>
      </label>
      <label class="me-3">Order:
        <select id="order-select" class="form-select form-select-sm">
          <option value="ASC" selected>ASC</option>
          <option value="DESC">DESC</option>
        </select>
      </label>
      <label>Page:
        <button id="prev-page" class="btn btn-sm btn-primary ms-2">Prev</button>
        <span id="page-number" class="px-2">1</span>
        <button id="next-page" class="btn btn-sm btn-primary">Next</button>
      </label>
    </div>
    <div id="winners-table"><p>Loading winners...</p></div>
  `;

  let page = Number(sessionStorage.getItem(WINNERS_PAGE_KEY) || "1");
  const limit = 10;
  let sortField: "wins" | "time" =
    (sessionStorage.getItem(SORT_KEY) as "wins" | "time") || "wins";
  let orderDir: "ASC" | "DESC" =
    (sessionStorage.getItem(ORDER_KEY) as "ASC" | "DESC") || "ASC";

  const sortSelect = document.getElementById(
    "sort-select",
  ) as HTMLSelectElement;
  const orderSelect = document.getElementById(
    "order-select",
  ) as HTMLSelectElement;
  sortSelect.value = sortField;
  orderSelect.value = orderDir;
  const prevBtn = document.getElementById("prev-page") as HTMLButtonElement;
  const nextBtn = document.getElementById("next-page") as HTMLButtonElement;
  const pageNumberDisplay = document.getElementById(
    "page-number",
  ) as HTMLElement;
  const tableContainer = document.getElementById(
    "winners-table",
  ) as HTMLElement;

  sortSelect.addEventListener("change", () => {
    sortField = sortSelect.value as any;
    sessionStorage.setItem(SORT_KEY, sortField);
    page = 1;
    sessionStorage.setItem(WINNERS_PAGE_KEY, page.toString());
    loadWinners();
  });
  orderSelect.addEventListener("change", () => {
    orderDir = orderSelect.value as any;
    sessionStorage.setItem(ORDER_KEY, orderDir);
    page = 1;
    sessionStorage.setItem(WINNERS_PAGE_KEY, page.toString());
    loadWinners();
  });
  prevBtn.addEventListener("click", () => {
    if (page > 1) {
      page--;
      sessionStorage.setItem(WINNERS_PAGE_KEY, page.toString());
      loadWinners();
    }
  });
  nextBtn.addEventListener("click", () => {
    page++;
    sessionStorage.setItem(WINNERS_PAGE_KEY, page.toString());
    loadWinners();
  });

  async function loadWinners() {
    tableContainer.innerHTML = "<p>Loading winners...</p>";
    try {
      const { data: winners, totalCount } = await getWinners(
        page,
        limit,
        sortField,
        orderDir,
      );
      const cars = await Promise.all(winners.map((w) => getCar(w.id)));

      const rows = winners
        .map((w, idx) => {
          const car = cars[idx];
          const rank = (page - 1) * limit + idx + 1;
          return `
          <tr>
            <td>${rank}</td>
            <td>${carIcon(car.color, 48, 24)}</td>
            <td>${car.name}</td>
            <td>${w.wins}</td>
            <td>${w.time.toFixed(2)}</td>
          </tr>
        `;
        })
        .join("");

      const isDarkMode = document.body.classList.contains("dark-mode");
      const tableClass = `table table-striped${isDarkMode ? " table-dark" : ""}`;
      tableContainer.innerHTML = `
        <table class="${tableClass}">
          <thead>
            <tr><th>#</th><th>Image</th><th>Name</th><th>Wins</th><th>Best Time</th></tr>
          </thead>
          <tbody>${rows}</tbody>
        </table>
      `;

      pageNumberDisplay.textContent = page.toString();
      prevBtn.disabled = page === 1;
      nextBtn.disabled =
        totalCount !== undefined ? page * limit >= totalCount : false;
    } catch (err: any) {
      tableContainer.innerHTML = `<p>Error loading winners: ${err.message}</p>`;
    }
  }

  loadWinners();
}
