/**
 * Returns an SVG string for a car icon with tinted body.
 * @param color - hex or CSS color for the car body
 * @param width - width of the SVG viewport
 * @param height - height of the SVG viewport
 */
export function carIcon(
  color: string,
  width: number = 64,
  height: number = 32,
): string {
  return `
    <svg width="${width}" height="${height}" viewBox="0 0 100 50" xmlns="http://www.w3.org/2000/svg" style="margin-right:8px;">
      <polygon points="25,20 40,10 60,10 75,20" fill="${color}" stroke="#000" stroke-width="2"/>
      <rect x="10" y="20" rx="8" ry="8" width="80" height="20" fill="${color}" stroke="#000" stroke-width="2"/>
      <circle cx="30" cy="40" r="6" fill="#000"/>
      <circle cx="70" cy="40" r="6" fill="#000"/>
    </svg>
  `;
}
