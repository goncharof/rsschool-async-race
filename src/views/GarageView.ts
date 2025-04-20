import {
  getCars,
  getCar,
  createCar,
  updateCar,
  deleteCar,
  startEngine,
  stopEngine,
  driveEngine,
  getWinner,
  createWinner,
  updateWinner,
} from "../api";
import { carIcon } from "../components/CarIcon";
import { pageHeader } from "../components/PageHeader";
import { CarGenerator } from "../utils/CarGenerator";

const PAGE_KEY = "garagePage";
const FORM_KEY = "garageForm";
interface GarageFormState {
  name?: string;
  color?: string;
}

type Car = { id: number; name: string; color: string };

function renderControls(initialColor: string = "#000000"): string {
  return `
    <div id="controls" class="d-flex justify-content-center align-items-center flex-wrap gap-2 mb-3">
      <div id="preview" class="d-inline-block ms-3 flex-shrink-0">${carIcon(initialColor)}</div>
      <input id="car-name" type="text" class="form-control d-inline-block w-auto me-2 flex-shrink-0" placeholder="Name">
      <input id="car-color" type="color" value="${initialColor}" class="form-control-color color-picker flex-shrink-0 me-2">
      <button id="create-btn" class="btn btn-success btn-sm flex-shrink-0 me-2 text-nowrap">Create</button>
      <button id="generate-btn" class="btn btn-secondary btn-sm flex-shrink-0 text-nowrap">Generate 100</button>
      <button id="reset-btn" class="btn btn-warning btn-sm flex-shrink-0 text-nowrap">Reset Race</button>
      <button id="race-all-btn" class="btn btn-info btn-sm flex-shrink-0 text-nowrap">Race All</button>
      <span id="race-result" class="badge bg-success text-white ms-3"></span>
    </div>`;
}

function renderPagination(currentPage: number): string {
  return `
    <div id="pagination" class="d-flex justify-content-center align-items-center gap-3">
      <button id="prev-page" class="btn btn-sm btn-primary">Prev</button>
      <span id="page-num" class="badge rounded-pill bg-info text-white px-3 py-2">#${currentPage}</span>
      <button id="next-page" class="btn btn-sm btn-primary">Next</button>
    </div>`;
}

function renderCarItem(car: Car): string {
  return `
    <div class="card car-item border p-3 mb-4 bg-light" data-id="${car.id}">
      <div class="card-body d-flex flex-column align-items-start text-start">
        <h5 class="card-title">${car.name}</h5>
        <div class="mb-2 car-icon-wrapper">${carIcon(car.color)}</div>
        <div class="d-flex gap-2">
          <button class="btn btn-sm btn-success start-btn">Start</button>
          <button class="btn btn-sm btn-secondary stop-btn">Stop</button>
          <button class="btn btn-sm btn-primary edit-btn">Edit</button>
          <button class="btn btn-sm btn-danger delete-btn">Delete</button>
        </div>
      </div>
      <div class="finish-flag" id="finish-${car.id}"></div>
    </div>`;
}

function renderEditDialog(car: Car): string {
  return `
    <div class="card-body d-flex flex-column align-items-start gap-2 text-start">
      <div class="d-flex align-items-center gap-2">
        <input id="edit-name-${car.id}" type="text" class="form-control w-auto" value="${car.name}">
        <input id="edit-color-${car.id}" type="color" class="form-control-color color-picker" value="${car.color}">
      </div>
      <div class="d-flex align-items-center gap-2">
        <div id="preview-${car.id}" class="d-inline-block">${carIcon(car.color)}</div>
      </div>
      <div class="d-flex gap-2 justify-content-start">
        <button id="save-${car.id}" class="btn btn-sm btn-success">Save</button>
        <button id="cancel-${car.id}" class="btn btn-sm btn-secondary">Cancel</button>
      </div>
    </div>`;
}

function animateCar(
  item: HTMLElement,
  velocity: number,
  distance: number,
): void {
  const icon = item.querySelector(".car-icon-wrapper") as HTMLElement;
  if (!icon) return;
  const iconRect = icon.getBoundingClientRect();
  const containerRect = item.getBoundingClientRect();
  const dx = containerRect.right - iconRect.left - iconRect.width;
  const durationMs = distance / velocity;
  icon.style.transition = `transform ${durationMs}ms linear`;
  icon.style.transform = `translateX(${dx}px)`;
}

function setCarButtons(item: HTMLElement, isRunning: boolean): void {
  const startBtn = item.querySelector(".start-btn") as HTMLButtonElement;
  const stopBtn = item.querySelector(".stop-btn") as HTMLButtonElement;
  const editBtn = item.querySelector(".edit-btn") as HTMLButtonElement;
  const deleteBtn = item.querySelector(".delete-btn") as HTMLButtonElement;
  startBtn.disabled = isRunning;
  stopBtn.disabled = !isRunning;
  editBtn.disabled = isRunning;
  deleteBtn.disabled = isRunning;
}

export function renderGarage(): void {
  const root = document.getElementById("view");
  if (!root) return;

  const runningCars = new Set<number>();
  const driveControllers = new Map<number, AbortController>();
  let raceEnded = false;
  const limit = 7;
  let page = Number(sessionStorage.getItem(PAGE_KEY) || "1");

  async function startCar(
    item: HTMLElement,
  ): Promise<{ velocity: number; distance: number; id: number }> {
    const id = Number(item.getAttribute("data-id"));
    if (runningCars.has(id)) return { velocity: 0, distance: 0, id };
    const controller = new AbortController();
    driveControllers.set(id, controller);
    runningCars.add(id);
    const { velocity, distance } = await startEngine(id);
    setCarButtons(item, true);
    animateCar(item, velocity, distance);

    driveEngine(id, controller.signal)
      .catch((error) => {
        if (error.name === "AbortError") return;
        if (
          error.message ===
          "Car has been stopped suddenly. It's engine was broken down."
        ) {
          const icon = item.querySelector(".car-icon-wrapper") as HTMLElement;
          const { transform } = getComputedStyle(icon);
          icon.style.transition = "";
          icon.style.transform = transform;
        }
      })
      .finally(() => driveControllers.delete(id));

    return { velocity, distance, id };
  }

  async function recordWinner(id: number, time: number): Promise<void> {
    try {
      const existing = await getWinner(id);
      const wins = existing.wins + 1;
      const bestTime = Math.min(existing.time, time);
      await updateWinner(id, { wins, time: bestTime });
    } catch {
      await createWinner({ id, wins: 1, time });
    }
  }

  function reset() {
    driveControllers.forEach((ctrl) => ctrl.abort());
    driveControllers.clear();
    runningCars.clear();
    raceEnded = false;
    raceResultEl.textContent = "";
    raceAllBtn.disabled = false;
    resetBtn.disabled = true;
    (carList.querySelectorAll(".car-item") as NodeListOf<HTMLElement>).forEach(
      (item) => {
        const icon = item.querySelector(".car-icon-wrapper") as HTMLElement;
        if (!icon) return;

        icon.style.transition = "";
        icon.style.transform = "";
        setCarButtons(item, false);
      },
    );
  }

  root.innerHTML = `
    ${pageHeader("Garage")}
    ${renderControls()}
    <div id='garage-container' class='border rounded p-3 mb-4 bg-white'>
      <div id='car-list' class='car-grid mb-3'></div>
      ${renderPagination(page)}
    </div>
    <div id="winner-preview" class="winner-preview">
      <div id="winner-text"></div>
      <button class="close-btn">OK</button>
    </div>
  `;

  const carList = document.getElementById("car-list")!;
  const prevBtn = document.getElementById("prev-page") as HTMLButtonElement;
  const nextBtn = document.getElementById("next-page") as HTMLButtonElement;
  const pageNum = document.getElementById("page-num")!;

  const nameInput = document.getElementById("car-name") as HTMLInputElement;
  const savedForm: GarageFormState = JSON.parse(
    sessionStorage.getItem(FORM_KEY) || "{}",
  );
  nameInput.value = savedForm.name || "";
  const colorInput = document.getElementById("car-color") as HTMLInputElement;
  colorInput.value = savedForm.color || colorInput.value;
  const createBtn = document.getElementById("create-btn") as HTMLButtonElement;
  const generateBtn = document.getElementById(
    "generate-btn",
  ) as HTMLButtonElement;
  const resetBtn = document.getElementById("reset-btn") as HTMLButtonElement;
  const raceAllBtn = document.getElementById(
    "race-all-btn",
  ) as HTMLButtonElement;
  const raceResultEl = document.getElementById("race-result") as HTMLElement;
  const preview = document.getElementById("preview")!;
  preview.innerHTML = carIcon(colorInput.value);

  const winnerPreview = document.getElementById(
    "winner-preview",
  ) as HTMLElement;
  const winnerText = document.getElementById("winner-text") as HTMLElement;
  const closeBtn = winnerPreview.querySelector(".close-btn") as HTMLElement;
  closeBtn.addEventListener("click", () =>
    winnerPreview.classList.remove("show"),
  );

  colorInput.addEventListener("input", () => {
    preview.innerHTML = carIcon(colorInput.value);
  });

  createBtn.addEventListener("click", async () => {
    if (!nameInput.value) return;
    reset();
    await createCar({ name: nameInput.value, color: colorInput.value });
    loadCars();
  });

  generateBtn.addEventListener("click", async () => {
    reset();
    generateBtn.disabled = true;
    await CarGenerator.batchCreate(100);
    generateBtn.disabled = false;
    loadCars();
  });

  resetBtn.disabled = true;
  resetBtn.addEventListener("click", () => {
    reset();
  });

  async function loadCars() {
    reset();
    const { data, totalCount } = await getCars(page, limit);
    carList.innerHTML = data.map((car) => renderCarItem(car)).join("");
    carList
      .querySelectorAll(".car-item")
      .forEach((el) => el.classList.add("fade-in"));
    pageNum.textContent = `#${page}`;
    prevBtn.disabled = page === 1;
    nextBtn.disabled =
      totalCount !== undefined ? page * limit >= totalCount : false;

    carList.querySelectorAll(".delete-btn").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        const id = Number(
          (e.currentTarget as HTMLElement)
            .closest(".car-item")!
            .getAttribute("data-id"),
        );
        const card = (e.currentTarget as HTMLElement).closest(
          ".car-item",
        ) as HTMLElement;
        card.classList.add("fade-out");
        card.addEventListener(
          "animationend",
          async () => {
            await deleteCar(id);
            loadCars();
          },
          { once: true },
        );
      });
    });

    carList.querySelectorAll(".edit-btn").forEach((btn) => {
      btn.addEventListener("click", async (e) => {
        const li = (e.currentTarget as HTMLElement).closest(".car-item")!;
        const id = Number(li.getAttribute("data-id"));
        const car = await getCar(id);
        li.innerHTML = renderEditDialog(car);
        const editName = document.getElementById(
          `edit-name-${id}`,
        ) as HTMLInputElement;
        const editColor = document.getElementById(
          `edit-color-${id}`,
        ) as HTMLInputElement;
        const saveBtn = document.getElementById(
          `save-${id}`,
        ) as HTMLButtonElement;
        const cancelBtn = document.getElementById(
          `cancel-${id}`,
        ) as HTMLButtonElement;
        const previewEl = document.getElementById(`preview-${id}`)!;
        editColor.addEventListener("input", () => {
          previewEl.innerHTML = carIcon(editColor.value);
        });
        saveBtn.addEventListener("click", async () => {
          await updateCar(id, { name: editName.value, color: editColor.value });
          loadCars();
        });
        cancelBtn.addEventListener("click", () => loadCars());
      });
    });

    (carList.querySelectorAll(".car-item") as NodeListOf<HTMLElement>).forEach(
      (item) => {
        const id = Number(item.getAttribute("data-id"));
        setCarButtons(item, runningCars.has(id));
      },
    );

    carList.querySelectorAll(".start-btn").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        const item = (e.currentTarget as HTMLElement).closest(
          ".car-item",
        ) as HTMLElement;
        startCar(item).catch(() => {});
        raceAllBtn.disabled = true;
        resetBtn.disabled = false;
      });
    });
    carList.querySelectorAll(".stop-btn").forEach((btn) => {
      btn.addEventListener("click", async (e) => {
        const item = (e.currentTarget as HTMLElement).closest(
          ".car-item",
        ) as HTMLElement;
        const id = Number(item.getAttribute("data-id"));
        const ctrl = driveControllers.get(id);
        if (ctrl) {
          ctrl.abort();
          driveControllers.delete(id);
        }
        stopEngine(id);
        runningCars.delete(id);
        if (runningCars.size === 0) {
          raceAllBtn.disabled = false;
          resetBtn.disabled = true;
        }
        setCarButtons(item, false);
        const icon = item.querySelector(".car-icon-wrapper") as HTMLElement;
        icon.style.transition = "";
        icon.style.transform = "";
      });
    });
  }

  nameInput.addEventListener("input", () =>
    sessionStorage.setItem(
      FORM_KEY,
      JSON.stringify({ name: nameInput.value, color: colorInput.value }),
    ),
  );
  colorInput.addEventListener("input", () =>
    sessionStorage.setItem(
      FORM_KEY,
      JSON.stringify({ name: nameInput.value, color: colorInput.value }),
    ),
  );

  prevBtn.addEventListener("click", () => {
    if (page > 1) {
      page--;
      loadCars();
    }
    sessionStorage.setItem(PAGE_KEY, page.toString());
  });
  nextBtn.addEventListener("click", () => {
    page++;
    loadCars();
    sessionStorage.setItem(PAGE_KEY, page.toString());
  });
  loadCars();

  raceAllBtn.addEventListener("click", () => {
    raceEnded = false;
    raceResultEl.textContent = "";
    raceAllBtn.disabled = true;

    const items = Array.from(
      carList.querySelectorAll(".car-item"),
    ) as HTMLElement[];
    const startPromises = items.map((item) => {
      const id = Number(item.getAttribute("data-id"));
      if (runningCars.has(id))
        return Promise.resolve({ velocity: 0, distance: 0, id });
      return startCar(item).then(({ velocity, distance, id }) => {
        const timeSec = distance / (velocity * 1000);
        const iconEl = item.querySelector(".car-icon-wrapper") as HTMLElement;
        iconEl.addEventListener(
          "transitionend",
          () => {
            if (!raceEnded) {
              raceEnded = true;
              const winner = (item.querySelector(".card-title") as HTMLElement)
                .textContent;
              winnerText.textContent = `Winner: ${winner} in ${timeSec.toFixed(2)}s`;
              winnerPreview.classList.add("show");
              recordWinner(id, timeSec);
            }
          },
          { once: true },
        );
        return { velocity, distance, id };
      });
    });
    Promise.all(startPromises).then(() => {
      resetBtn.disabled = false;
    });
  });
}
