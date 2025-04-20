export type ViewHandler = () => void;
export interface ViewsMap {
  [route: string]: ViewHandler;
}

let routeMap: ViewsMap;
let currentView: string = "garage";

export function initRouter(map: ViewsMap): void {
  routeMap = map;
  applyRoute();
}

export function navigate(view: string): void {
  currentView = view;
  applyRoute();
}

function applyRoute(): void {
  const viewName = currentView;
  const handler = routeMap[viewName];
  if (handler) handler();
  document
    .querySelectorAll(".nav-link")
    .forEach((el) => el.classList.remove("active"));
  const activeLink = document.getElementById(`nav-${viewName}`);
  activeLink?.classList.add("active");
}
