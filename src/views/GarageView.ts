import { getCars, getCar, createCar, updateCar, deleteCar, startEngine, stopEngine, driveEngine } from '../api';
import { carIcon } from '../components/CarIcon';
import { pageHeader } from '../components/PageHeader';
import { CarGenerator } from '../utils/CarGenerator';

type Car = { id: number; name: string; color: string };

function renderControls(initialColor: string = '#000000'): string {
  return `
    <div id="controls" class="d-flex justify-content-center align-items-center flex-wrap gap-2 mb-3">
      <div id="preview" class="d-inline-block ms-3 flex-shrink-0">${carIcon(initialColor)}</div>
      <input id="car-name" type="text" class="form-control d-inline-block w-auto me-2 flex-shrink-0" placeholder="Name">
      <input id="car-color" type="color" value="${initialColor}" class="form-control-color color-picker flex-shrink-0 me-2">
      <button id="create-btn" class="btn btn-success btn-sm flex-shrink-0 me-2 text-nowrap">Create</button>
      <button id="generate-btn" class="btn btn-secondary btn-sm flex-shrink-0 text-nowrap">Generate 100</button>
      <button id="dark-toggle" class="btn btn-secondary btn-sm flex-shrink-0 text-nowrap">Dark Mode</button>
      <button id="reset-btn" class="btn btn-warning btn-sm flex-shrink-0 text-nowrap">Reset Race</button>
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

function animateCar(item: HTMLElement, velocity: number, distance: number): void {
  const icon = item.querySelector('.car-icon-wrapper') as HTMLElement;
  const finish = item.querySelector('.finish-flag') as HTMLElement;
  if (!icon || !finish) return;
  const iconRect = icon.getBoundingClientRect();
  const finishRect = finish.getBoundingClientRect();
  const dx = finishRect.left - iconRect.left - iconRect.width;
  const durationMs = distance / velocity;
  icon.style.transition = `transform ${durationMs}ms linear`;
  icon.style.transform = `translateX(${dx}px)`;
}

export function renderGarage(): void {
  const root = document.getElementById('view');
  if (!root) return;

  const runningCars = new Set<number>();
  const driveControllers = new Map<number, AbortController>();
  const limit = 7;
  let page = 1;

  root.innerHTML = `
    ${pageHeader('Garage')}
    ${renderControls()}
    <div id="garage-container" class="border rounded p-3 mb-4 bg-white">
      <div id="car-list" class="car-grid mb-3"></div>
      ${renderPagination(page)}
    </div>
  `;

  const carList = document.getElementById('car-list')!;
  const prevBtn = document.getElementById('prev-page') as HTMLButtonElement;
  const nextBtn = document.getElementById('next-page') as HTMLButtonElement;
  const pageNum = document.getElementById('page-num')!;

  const nameInput = document.getElementById('car-name') as HTMLInputElement;
  const colorInput = document.getElementById('car-color') as HTMLInputElement;
  const createBtn = document.getElementById('create-btn') as HTMLButtonElement;
  const generateBtn = document.getElementById('generate-btn') as HTMLButtonElement;
  const resetBtn = document.getElementById('reset-btn') as HTMLButtonElement;
  const preview = document.getElementById('preview')!;

  colorInput.addEventListener('input', () => {
    preview.innerHTML = carIcon(colorInput.value);
  });

  createBtn.addEventListener('click', async () => {
    if (!nameInput.value) return;
    await createCar({ name: nameInput.value, color: colorInput.value });
    loadCars();
  });

  generateBtn.addEventListener('click', async () => {
    generateBtn.disabled = true;
    await CarGenerator.batchCreate(100);
    generateBtn.disabled = false;
    loadCars();
  });

  resetBtn.addEventListener('click', () => {
    driveControllers.forEach(ctrl => ctrl.abort());
    driveControllers.clear();
    runningCars.clear();
    carList.querySelectorAll('.car-item').forEach(item => {
      const icon = item.querySelector('.car-icon-wrapper') as HTMLElement;
      icon.style.transition = '';
      icon.style.transform = '';
      (item.querySelector('.start-btn') as HTMLButtonElement).disabled = false;
      (item.querySelector('.stop-btn') as HTMLButtonElement).disabled = true;
    });
  });

  async function loadCars() {
    const { data, totalCount } = await getCars(page, limit);
    carList.innerHTML = data.map(car => renderCarItem(car)).join('');
    carList.querySelectorAll('.car-item').forEach(el => el.classList.add('fade-in'));
    pageNum.textContent = `#${page}`;
    prevBtn.disabled = page === 1;
    nextBtn.disabled = totalCount !== undefined ? page * limit >= totalCount : false;

    carList.querySelectorAll('.delete-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const id = Number((e.currentTarget as HTMLElement).closest('.car-item')!.getAttribute('data-id'));
        const card = (e.currentTarget as HTMLElement).closest('.car-item') as HTMLElement;
        card.classList.add('fade-out');
        card.addEventListener('animationend', async () => {
          await deleteCar(id);
          loadCars();
        }, { once: true });
      });
    });

    carList.querySelectorAll('.edit-btn').forEach(btn => {
      btn.addEventListener('click', async (e) => {
        const li = (e.currentTarget as HTMLElement).closest('.car-item')!;
        const id = Number(li.getAttribute('data-id'));
        const car = await getCar(id);
        li.innerHTML = renderEditDialog(car);
        const editName = document.getElementById(`edit-name-${id}`) as HTMLInputElement;
        const editColor = document.getElementById(`edit-color-${id}`) as HTMLInputElement;
        const saveBtn = document.getElementById(`save-${id}`) as HTMLButtonElement;
        const cancelBtn = document.getElementById(`cancel-${id}`) as HTMLButtonElement;
        const previewEl = document.getElementById(`preview-${id}`)!;
        editColor.addEventListener('input', () => {
          previewEl.innerHTML = carIcon(editColor.value);
        });
        saveBtn.addEventListener('click', async () => {
          await updateCar(id, { name: editName.value, color: editColor.value });
          loadCars();
        });
        cancelBtn.addEventListener('click', () => loadCars());
      });
    });

    carList.querySelectorAll('.car-item').forEach(item => {
      const id = Number(item.getAttribute('data-id'));
      const startBtn = item.querySelector('.start-btn') as HTMLButtonElement;
      const stopBtn = item.querySelector('.stop-btn') as HTMLButtonElement;
      startBtn.disabled = runningCars.has(id);
      stopBtn.disabled = !runningCars.has(id);
    });

    carList.querySelectorAll('.start-btn').forEach(btn => {
      btn.addEventListener('click', async (e) => {
        const item = (e.currentTarget as HTMLElement).closest('.car-item') as HTMLElement;
        const id = Number(item.getAttribute('data-id'));
        if (runningCars.has(id)) return;
        const controller = new AbortController();
        driveControllers.set(id, controller);
        const { velocity, distance } = await startEngine(id);
        runningCars.add(id);
        (item.querySelector('.start-btn') as HTMLButtonElement).disabled = true;
        (item.querySelector('.stop-btn') as HTMLButtonElement).disabled = false;
        animateCar(item, velocity, distance);
        driveEngine(id, controller.signal).catch((error) => {
          if (error.name === 'AbortError') return;
          if(error.message === "Car has been stopped suddenly. It's engine was broken down.") {
            const icon = item.querySelector('.car-icon-wrapper') as HTMLElement;
            const transform = getComputedStyle(icon).transform;
            icon.style.transition = '';
            icon.style.transform = transform;
          }
        });
      });
    });
    carList.querySelectorAll('.stop-btn').forEach(btn => {
      btn.addEventListener('click', async (e) => {
        const item = (e.currentTarget as HTMLElement).closest('.car-item') as HTMLElement;
        const id = Number(item.getAttribute('data-id'));
        const ctrl = driveControllers.get(id);
        if (ctrl) { ctrl.abort(); driveControllers.delete(id); }
        stopEngine(id);
        runningCars.delete(id);
        (item.querySelector('.start-btn') as HTMLButtonElement).disabled = false;
        (item.querySelector('.stop-btn') as HTMLButtonElement).disabled = true;
        const icon = item.querySelector('.car-icon-wrapper') as HTMLElement;
        icon.style.transition = '';
        icon.style.transform = '';
      });
    });
  }

  prevBtn.addEventListener('click', () => { if (page > 1) { page--; loadCars(); } });
  nextBtn.addEventListener('click', () => { page++; loadCars(); });
  loadCars();

  const darkToggle = document.getElementById('dark-toggle') as HTMLButtonElement;
  const garageContainer = document.getElementById('garage-container') as HTMLElement;
  darkToggle.addEventListener('click', () => {
    const isDark = garageContainer.classList.toggle('dark-mode');
    darkToggle.textContent = isDark ? 'Light Mode' : 'Dark Mode';
  });
}
