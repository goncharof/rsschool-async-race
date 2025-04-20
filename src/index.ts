import 'bootstrap/dist/css/bootstrap.min.css';
import { initRouter, navigate } from './router';
import { renderGarage } from './views/GarageView';
import { renderWinners } from './views/WinnersView';

function setupNav(): void {
  const navHtml = `
    <nav class="nav nav-pills mb-3">
      <a href="#/garage" id="nav-garage" class="nav-link">Garage</a>
      <a href="#/winners" id="nav-winners" class="nav-link">Winners</a>
    </nav>
  `;

  document.getElementById('nav-container')!.insertAdjacentHTML('afterbegin', navHtml);
  document.getElementById('nav-garage')!.addEventListener('click', () => navigate('garage'));
  document.getElementById('nav-winners')!.addEventListener('click', () => navigate('winners'));
}

function main(): void {
  setupNav();
  initRouter({ garage: renderGarage, winners: renderWinners });
}

main();
