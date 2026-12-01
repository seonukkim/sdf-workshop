// History router. Screens are functions (root, params) => cleanup.

import { focusHeading } from './ui.js';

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
  // Each screen gets a fresh #app, so click handlers a screen put on the root never fire on the next screen
  // (before this, a visit to the Me tab made chef taps on the map select only that chef).
  const old = document.getElementById('app');
  const had = document.activeElement;
  const inApp = !had || had === document.body || old.contains(had);
  const root = old.cloneNode(false);
  old.replaceWith(root);
  cleanup = screen(root, ...params) || null;
  // Keyboard and screen reader users start the new screen at its heading, unless the screen took focus itself
  // or the press came from the presenter panel, which keeps it.
  if (inApp && !root.contains(document.activeElement)) focusHeading(root);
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
