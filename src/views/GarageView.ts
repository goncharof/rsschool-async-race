export function renderGarage(): void {
  const root = document.getElementById('view');
  if (!root) return;

  root.innerHTML = `
    <h1>Garage</h1>
    <p>This is the Garage view.</p>
  `;
}
