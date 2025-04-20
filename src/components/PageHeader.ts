/**
 * Returns an HTML string for a styled page header with stars.
 * @param title - The header title text.
 */
export function pageHeader(title: string): string {
  return `
    <div class="d-flex justify-content-center align-items-center mb-4">
      <span class="text-warning me-3" style="font-size:2rem;">&#9733;</span>
      <h1 class="display-4 fw-bold text-primary mb-0">${title}</h1>
      <span class="text-warning ms-3" style="font-size:2rem;">&#9733;</span>
    </div>
  `;
}
