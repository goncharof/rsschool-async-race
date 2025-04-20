export type ViewHandler = () => void;
export interface ViewsMap {
  [route: string]: ViewHandler;
}

let routeMap: ViewsMap;

export function initRouter(map: ViewsMap): void {
  routeMap = map;
  window.addEventListener('hashchange', applyRoute);
  applyRoute();
}

export function navigate(view: string): void {
  window.location.hash = `#/${view}`;
}

function applyRoute(): void {
  const hash = window.location.hash;
  const viewName = hash.startsWith('#/') ? hash.slice(2) : 'garage';
  const handler = routeMap[viewName];
  if (handler) handler();
}
