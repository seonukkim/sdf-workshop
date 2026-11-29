// History router. Screens are functions (root, params) => cleanup.

const routes = [];
let cleanup = null;
let depth = 0; // pages opened inside the app in this tab, so "back" never leaves the site

export function route(re, screen) { routes.push([re, screen]); }

export function render() {
  const path = location.pathname.replace(/\/+$/, '') || '/';
  let screen = null, params = [];
  for (const [re, fn] of routes) {
    const m = path.match(re);
    if (m) { screen = fn; params = m.slice(1); break; }
  }
  if (!screen) { history.replaceState({ d: depth }, '', '/'); return render(); }
  if (cleanup) { try { cleanup(); } catch { /* ignore */ } }
  const root = document.getElementById('app');
  root.innerHTML = '';
  root.scrollTop = 0;
  cleanup = screen(root, ...params) || null;
  // a screen may rewrite the address (the /origin/:id shortcut opens the map), so report where we ended up
  window.dispatchEvent(new CustomEvent('tmc:route', { detail: location.pathname.replace(/\/+$/, '') || '/' }));
}

export function go(path, { replace = false } = {}) {
  if (location.pathname === path && !replace) { render(); return; }
  if (replace) history.replaceState({ d: depth }, '', path);
  else { depth += 1; history.pushState({ d: depth }, '', path); }
  render();
}

export function back(fallback = '/') {
  if (depth > 0) { depth -= 1; history.back(); }
  else go(fallback, { replace: true });
}

export function initRouter() {
  window.addEventListener('popstate', (e) => { depth = e.state?.d ?? 0; render(); });
  history.replaceState({ d: 0 }, '', location.pathname + location.search);
  render();
}
