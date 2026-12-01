const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ESC[c]);

export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

// Figma icon files live in /img/ui; sizes come from the design.
export const ui = (name, w, h = w, cls = '') =>
  `<img class="ico ${cls}" src="/img/ui/${name}.svg" width="${w}" height="${h}" alt="" aria-hidden="true">`;

// A control is found again after a redraw by its id, or else by all its data-* attributes together.
export function focusKey(el) {
  if (!el || el === document.body) return '';
  if (el.id) return `#${CSS.escape(el.id)}`;
  const data = [...el.attributes].filter((a) => a.name.startsWith('data-'));
  return data.length ? data.map((a) => `[${a.name}="${CSS.escape(a.value)}"]`).join('') : '';
}

// Redraws part of a screen and puts the keyboard back on the control that had it, so a tap or a key press
// never drops focus to the page. If that control is gone, hidden or disabled, focus goes to `fallback`.
export function keepFocus(root, paint, fallback = null) {
  const had = document.activeElement;
  const key = root.contains(had) ? focusKey(had) : '';
  paint();
  if (!key || root.contains(document.activeElement)) return;
  const el = root.querySelector(key);
  const next = el && !el.disabled && el.getClientRects().length ? el : (typeof fallback === 'function' ? fallback() : fallback);
  next?.focus({ preventScroll: true });
}

let toastTimer;
export function toast(msg) {
  const el = document.getElementById('toast');
  if (!el) return;
  el.textContent = msg;
  el.classList.add('on');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('on'), 2600);
}

// Korean particles: hasFinal('황궁쟁반짜장') → true
export function hasFinal(word) {
  const s = String(word).trim();
  const c = s.charCodeAt(s.length - 1);
  if (c >= 0xac00 && c <= 0xd7a3) return (c - 0xac00) % 28 !== 0;
  return /[0-9lmnLMN]$/.test(s); // rough guess for Latin letters and digits
}
export function rieulFinal(word) {
  const s = String(word).trim();
  const c = s.charCodeAt(s.length - 1);
  return c >= 0xac00 && c <= 0xd7a3 && (c - 0xac00) % 28 === 8;
}
export const ro = (w) => (hasFinal(w) && !rieulFinal(w) ? '으로' : '로');
export const eul = (w) => (hasFinal(w) ? '을' : '를');
export const ga = (w) => (hasFinal(w) ? '이' : '가');

export const comma = (n) => Number(n).toLocaleString('en-US');

export function seoulNow() {
  // the prototype is set in Ulsan; show Korean dates even on a laptop abroad
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Seoul', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', hour12: false,
  }).formatToParts(new Date());
  const get = (t) => Number(parts.find((p) => p.type === t)?.value);
  return { y: get('year'), m: get('month'), d: get('day'), h: get('hour') % 24, min: get('minute') };
}

export const wait = (ms) => new Promise((r) => setTimeout(r, ms));
