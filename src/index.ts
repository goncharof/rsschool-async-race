import 'bootstrap/dist/css/bootstrap.min.css';
import './style.css';
import { initRouter, navigate } from './router';
import { renderGarage } from './views/GarageView';
import { renderWinners } from './views/WinnersView';

function setupNav(): void {
  const navHtml = `
    <nav class="navbar navbar-expand-lg navbar-light bg-light">
      <div class="container-fluid">
        <a class="navbar-brand" href="#">Async Race</a>
        <div>
          <ul class="nav nav-pills">
            <li class="nav-item">
              <a href="#/garage" id="nav-garage" class="nav-link">Garage</a>
            </li>
            <li class="nav-item">
              <a href="#/winners" id="nav-winners" class="nav-link">Winners</a>
            </li>
          </ul>
        </div>
      </div>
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
