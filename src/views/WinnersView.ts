export function renderWinners(): void {
  const root = document.getElementById('view');
  if (!root) return;
  root.innerHTML = `
    <h1>Winners</h1>
    <p>This is the Winners view.</p>
  `;
}
