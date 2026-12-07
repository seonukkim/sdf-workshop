// Shared pieces built from the Figma components (nav bar, rows, chef card, sheets).

import { S, t, L, chef, origin, chefOf, img } from './store.js';
import { esc, ui, comma, $, focusKey } from './util.js';
import { go } from './router.js';
import { glyph, face } from './glyphs.js';

// The desktop frame's status bar and home indicator: white over photos and the lock screen, dark elsewhere.
export function setChrome({ light = false, indicator = 'dark' } = {}) {
  const phone = document.getElementById('phone');
  phone?.classList.toggle('sb-light', light);
  phone?.classList.toggle('hi-light', indicator !== 'dark');
  phone?.classList.toggle('hi-lock', indicator === 'lock');
}

// ---------------------------------------------------------------- bottom navigation
const TABS = [
  { id: 'home', path: '/home', icon: 'icon-home', key: 'navHome' },
  { id: 'explore', path: '/', icon: 'icon-explore', key: 'navExplore' },
  { id: 'bookings', path: '/bookings', icon: 'icon-cal', key: 'navBookings' },
  { id: 'me', path: '/me', icon: 'icon-user', key: 'navMe' },
];
export function navBar(active) {
  return `<nav class="nav" aria-label="TrustMyChef">${TABS.map((tb) => `
    <a class="nav-item${tb.id === active ? ' on' : ''}" href="${tb.path}" data-go="${tb.path}"${tb.id === active ? ' aria-current="page"' : ''}>
      <span class="nav-pill"><span class="nav-ico" style="--ico:url(/img/ui/${tb.icon}.svg)"></span></span>
      <span class="nav-label">${esc(t(tb.key))}</span>
    </a>`).join('')}</nav>`;
}

// Links inside screens: <a data-go="/path">; plain clicks stay in the app.
// Once per root: a screen that redraws itself (Me, Bookings) calls this again on the same root.
const linked = new WeakSet();
export function bindLinks(root) {
  if (linked.has(root)) return;
  linked.add(root);
  root.addEventListener('click', (e) => {
    const a = e.target.closest('[data-go]');
    if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey) return;
    e.preventDefault();
    go(a.dataset.go);
  });
}

// ---------------------------------------------------------------- place helpers
export function thumb(p, cls = 'thumb') {
  const src = img(p);
  if (src) return `<span class="${cls}"><img src="${src}" alt="" loading="lazy"></span>`;
  return `<span class="${cls} thumb-none" aria-hidden="true">${face(p.icon, esc(L(p.name).slice(0, 1)))}</span>`;
}

export function walkText(p, range = 'walk') {
  if (range === 'drive') return t('drive', { n: Math.max(1, Math.round(p.walk / 3)) });
  return t('walk', { n: p.walk });
}

// Who recommended a place, the same on every card and list (Figma v9 rule): one chef "백종원 영상 속 닭칼국수",
// two "백종원, 성시경 영상 속 닭칼국수", three or more "백종원 외 2명 영상 속 닭칼국수". A chef's place: "A 레스토랑 출신 셰프".
export function videoSub(p) {
  if (!p.videos) {
    const o = chefOf(p)?.entries?.[0]?.org;
    return o ? t('fromOriginChef', { origin: L(origin(o)?.name) }) : L(p.kind);
  }
  const who = [...new Set(p.videos.map((v) => v.chef))].map(chef).filter(Boolean).map((c) => L(S.lang === 'ko' ? c.name : c.short));
  const dish = L(p.pin);
  if (who.length >= 3) return t('inVideosMore', { who: who[0], n: who.length - 1, dish });
  if (S.lang === 'ko') return t('inVideo', { who: who.join(', '), dish });
  return who.length === 2 ? t('inVideos', { who: `${who[0]}'s and ${who[1]}`, dish }) : t('inVideo', { who: who[0], dish });
}

export const price = (n) => t('won', { n: comma(n) });

// ---------------------------------------------------------------- chef career lines
// "미쉐린 2스타 A 레스토랑에서 6년, 수셰프 출신" / "Sous chef at Restaurant A (2 Michelin stars) for 6 years"
export function entryLine(e) {
  const where = L(e.where).trim(), note = L(e.note).trim(), years = L(e.years).trim(), role = L(e.role).trim();
  if (S.lang === 'ko') {
    const head = `${note ? note + ' ' : ''}${where}`;
    if (years && role) return `${head}에서 ${years}, ${role} 출신`;
    if (years) return `${head}에서 ${years}`;
    if (role) return `${head} ${role} 출신`;
    return `${head} 출신`;
  }
  return `${role || 'Worked'} at ${where}${note ? ` (${note})` : ''}${years ? ` for ${years}` : ''}`;
}

// The "셰프" block of the place page (Figma 837:843), also used as the owner's preview.
export function chefBlock(c, { link = true } = {}) {
  const main = c.entries[0];
  const o = main?.org ? origin(main.org) : null;
  const chip = o
    ? `<${link ? `a href="/origin/${o.id}" data-go="/origin/${o.id}"` : 'span'} class="lineage-chip">${esc(t('fromOrigin', { origin: L(o.name) }))}${ui('chip-chevron', 5.6, 9.6)}</${link ? 'a' : 'span'}>`
    : '';
  const lines = c.entries.map((e, i) => {
    const text = i === 0 && c.line ? L(c.line) : entryLine(e);
    return `<p class="chef-line">${esc(text)}</p><p class="chef-src"><b>${esc(t('source'))}</b>  ${esc(t('src_' + (e.source || 'naver')))}</p>`;
  }).join('');
  // a place's own chef shows the initial, as Figma v9 draws 송 셰프 (1258:906); pictograms are for the chefs you follow
  return `<div class="chef-card">
    <span class="avatar44">${esc(L(c.initial))}</span>
    <div class="chef-info">
      <p class="chef-name">${esc(L(c.name))}</p>
      ${chip}
      ${lines}
    </div>
  </div>`;
}

// Row for a place by an alumnus (Figma v9 1261:63): the photo, or the kitchen's pictogram on a light orange tile;
// the place and its walk; "윤 셰프, A 레스토랑에서 4년, 파스타 파트 출신"; and a short source line.
export function lineageRow(p) {
  const c = chefOf(p);
  const e = c.entries[0];
  const line = c.line ? L(c.line) : entryLine(e);
  const src = img(p);
  const kitchen = e?.org ? origin(e.org) : null;
  const tile = src
    ? `<span class="lrow-tile"><img src="${src}" alt="" loading="lazy"></span>`
    : `<span class="lrow-tile thumb-none" aria-hidden="true">${face(kitchen?.tile || kitchen?.icon || p.icon, esc(L(p.name).slice(0, 1)))}</span>`;
  return `<a class="lrow" href="/place/${p.id}" data-go="/place/${p.id}">
    ${tile}
    <span class="lrow-text">
      <span class="lrow-top"><span class="lrow-name">${esc(L(p.name))}</span><span class="lrow-walk">${esc(walkText(p))}</span></span>
      <span class="lrow-line">${esc(L(c.name))}, ${esc(line)}</span>
      <span class="lrow-src">${esc(t('source'))}  ${esc(t('srcShort_' + (e.source || 'naver')))}</span>
    </span>
  </a>`;
}

// Space taken by the phone's own status bar: 46px inside the desktop phone frame (Figma status bar), safe area on phones.
export function insetTop() {
  let probe = document.getElementById('inset-probe');
  if (!probe) {
    probe = document.createElement('div');
    probe.id = 'inset-probe';
    document.getElementById('app').appendChild(probe);
  }
  return probe.offsetHeight || 0;
}

// ---------------------------------------------------------------- list row (thumb 48, Figma v9 1258:993)
export function placeRow(p, { sub, right = '', radio = null, href = true, divider = true } = {}) {
  const tag = href && radio == null ? `a href="/place/${p.id}" data-go="/place/${p.id}"` : `button type="button" data-row="${p.id}"`;
  const close = href && radio == null ? 'a' : 'button';
  const r = radio == null ? '' : ui(radio ? 'radio-on-28' : 'radio-off-28', 28, 28, 'row-radio') + (radio ? ui('check-white-14', 14, 14, 'row-check') : '');
  return `<${tag} class="row${divider ? ' row--div' : ''}${radio ? ' on' : ''}"${radio != null ? ` aria-pressed="${radio}"` : ''}>
    ${thumb(p)}
    <span class="row-text">
      <span class="row-name">${esc(L(p.name))}</span>
      <span class="row-sub"><span class="row-sub-text">${esc(sub ?? videoSub(p))}</span>${right ? `<span class="row-walk">${esc(right)}</span>` : ''}</span>
    </span>
    ${r}
  </${close}>`;
}

// The screen's heading takes focus (not shown) when what had it is gone, so screen readers start from the top.
export function focusHeading(root) {
  const h1 = root?.querySelector('h1');
  if (!h1 || h1.closest('[inert]')) return false;
  h1.tabIndex = -1;
  h1.focus({ preventScroll: true });
  return true;
}

// ---------------------------------------------------------------- bottom sheet over a scrim
// Only the top open sheet can be used; the screen and any sheet under it are inert until it closes.
// A screen that redraws itself under an open sheet calls this again.
export function syncInert(app = document.getElementById('app')) {
  if (!app) return;
  const top = [...app.children].filter((c) => c.classList.contains('sheet-layer') && !c.dataset.closing).at(-1);
  for (const c of app.children) c.inert = !!top && c !== top;
}

let sheetSeq = 0;
// A sheet is a dialog: named by its title, focused when it opens, closed by the grabber, the scrim or Escape,
// and on close the keyboard goes back to the control that opened it.
export function openSheet(html, { onClose, cls = '' } = {}) {
  const app = document.getElementById('app');
  const opener = focusKey(document.activeElement);
  const wrap = document.createElement('div');
  wrap.className = 'sheet-layer';
  wrap.innerHTML = `<div class="scrim" data-close></div><section class="sheet ${cls}" role="dialog" aria-modal="true" tabindex="-1"><button type="button" class="grabber" data-close aria-label="${esc(t('close'))}"></button>${html}</section>`;
  const sheet = $('.sheet', wrap);
  const title = $('.sheet-title', sheet);
  if (title) { title.id ||= `sheet-title-${++sheetSeq}`; sheet.setAttribute('aria-labelledby', title.id); }
  app.appendChild(wrap);
  syncInert(app);
  sheet.focus({ preventScroll: true });
  requestAnimationFrame(() => wrap.classList.add('in'));
  const onKey = (e) => { if (e.key === 'Escape' && !wrap.inert && !wrap.dataset.closing) { e.preventDefault(); close('esc'); } };
  document.addEventListener('keydown', onKey);
  function close(why) {
    if (wrap.dataset.closing) return;
    wrap.dataset.closing = '1';
    document.removeEventListener('keydown', onKey);
    wrap.classList.remove('in');
    setTimeout(() => wrap.remove(), 180);
    const live = document.getElementById('app');
    syncInert(live);
    onClose?.(why);
    if (live && (!live.contains(document.activeElement) || wrap.contains(document.activeElement))) {
      const back = opener && [...live.querySelectorAll(opener)].find((el) => !wrap.contains(el) && !el.closest('[inert]'));
      if (back) back.focus({ preventScroll: true });
      else focusHeading(live);
    }
  }
  wrap.addEventListener('click', (e) => { if (e.target.closest('[data-close]')) close('scrim'); });
  return { el: sheet, close };
}

export function confirmSheet({ title, body = '', ok, cancel, onOk }) {
  const s = openSheet(`
    <h2 class="sheet-title">${esc(title)}</h2>
    ${body ? `<p class="sheet-sub">${esc(body)}</p>` : ''}
    <div class="btn-pair"><button class="btn btn-2" data-close>${esc(cancel)}</button><button class="btn btn-1" data-ok>${esc(ok)}</button></div>`, { cls: 'sheet--confirm' });
  s.el.querySelector('[data-ok]').addEventListener('click', () => { s.close('ok'); onOk(); });
  return s;
}

// Avatar circle used in rows of chefs and kitchens (40px, Figma chef row); face is ready HTML (a pictogram)
export function avatar40({ letter, face: inner = null, on = false, label, attrs = '', add = false }) {
  if (add) {
    return `<button type="button" class="av" ${attrs}><span class="av-c av-add">${ui('avatar-add-40', 56, 56, 'av-bg')}${ui('icon-person', 24, 24, 'av-person')}<span class="av-plus">${ui('plus-badge-18', 18, 18)}${ui('icon-plus-10', 10, 10, 'av-plus-i')}</span></span><span class="av-label">${esc(label)}</span></button>`;
  }
  return `<button type="button" class="av${on ? ' on' : ''}" ${attrs}><span class="av-c">${on ? ui('ring-46', 46, 46, 'av-ring') : ''}${ui(on ? 'avatar-on-40' : 'avatar-off-40', 56, 56, 'av-bg')}<span class="av-letter">${inner ?? esc(letter)}</span></span><span class="av-label">${esc(label)}</span></button>`;
}
