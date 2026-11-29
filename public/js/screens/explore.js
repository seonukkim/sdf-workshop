// 탐색 (Figma 837:96 지도, 837:220 카드 접음, 837:346 핀 누름, 837:520 셰프 출신 탭, 837:616 A 레스토랑 누름, 837:728 핀 누름)

import { S, t, L, chef, origin, followedChefs, followedOrigins, placesForChef, placesForOrigin, img, saveFollows } from '../store.js';
import { esc, ui, toast, $, eul } from '../util.js';
import { mountMap } from '../map.js';
import { navBar, bindLinks, videoSub, walkText, placeRow, lineageRow, avatar40, openSheet, insetTop, setChrome } from '../ui.js';
import { go } from '../router.js';

export function visiblePlaces() {
  const ex = S.explore;
  const seen = new Set();
  const out = [];
  const add = (p) => { if (!seen.has(p.id)) { seen.add(p.id); out.push(p); } };
  if (ex.mode === 'video') [...ex.chefs].forEach((id) => placesForChef(id).forEach(add));
  else [...ex.origins].forEach((id) => placesForOrigin(id).forEach(add));
  return out;
}

export const mapAt = (w) => [Math.round((w * 295) / 393), 350 - 46 + insetTop()];

// Picking a kitchen anywhere else (마이 tab, the chip on a place page, search) opens this map with its places pinned.
export function showOriginOnMap(id) {
  Object.assign(S.explore, { mode: 'origin', origins: new Set([id]), view: 'map', focus: null, collapsed: false });
}

export function explore(root) {
  setChrome();
  const ex = S.explore;
  root.innerHTML = `<div class="scr scr-explore">
    <div class="map" id="map"></div>
    <div class="list-view" id="list" hidden></div>
    <div class="topbar">
      <a class="search" href="/search" data-go="/search">${ui('icon-search', 20)}<span>${esc(t('search'))}</span></a>
      <button type="button" class="round46" id="view-switch"></button>
    </div>
    <section class="mode-card" id="mode-card"></section>
    <button type="button" class="expand" id="expand" aria-label="${esc(t('expand'))}" hidden>${ui('expand-down-46', 62, 62)}</button>
    <button type="button" class="locate" id="locate" aria-label="${esc(t('locate'))}">${ui('icon-crosshair', 20)}</button>
    <a class="osm" href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">${esc(t('osm'))}</a>
    <button type="button" class="fab" id="fab">${ui('icon-bolt', 18)}<span>${esc(t('bookCta'))}</span></button>
    <div id="card-slot"></div>
    ${navBar('explore')}
  </div>`;
  const scr = $('.scr-explore', root);
  bindLinks(root);

  const map = mountMap($('#map', root), {
    origin: S.data.origin.at,
    zoom: S.data.origin.zoom,
    at: mapAt,
    pins: [],
    onPin: (id) => { ex.focus = ex.focus === id ? null : id; refresh(); },
    onMap: () => { if (ex.focus) { ex.focus = null; refresh(); } },
  });

  function pins() {
    return visiblePlaces().map((p) => ({ id: p.id, at: p.pinAt || p.at, label: L(p.pin), state: ex.focus === p.id ? 'view' : 'base' }));
  }

  function modeCard() {
    const isVideo = ex.mode === 'video';
    const items = isVideo
      ? followedChefs().map((c) => avatar40({ letter: L(c.initial), on: ex.chefs.has(c.id), label: L(S.lang === 'ko' ? c.name : c.short), attrs: `data-chef="${c.id}"` })).join('') + avatar40({ add: true, label: t('addChef'), attrs: 'data-add="chef"' })
      : followedOrigins().map((o) => avatar40({ letter: o.initial, on: ex.origins.has(o.id), label: L(o.name), attrs: `data-origin="${o.id}"` })).join('') + avatar40({ add: true, label: t('addOrigin'), attrs: 'data-add="origin"' });
    return `<div class="seg" role="tablist">
        <button type="button" role="tab" class="seg-item${isVideo ? ' on' : ''}" aria-selected="${isVideo}" data-mode="video">${esc(t('modeVideo'))}</button>
        <button type="button" role="tab" class="seg-item${!isVideo ? ' on' : ''}" aria-selected="${!isVideo}" data-mode="origin">${esc(t('modeOrigin'))}</button>
      </div>
      <button type="button" class="collapse" id="collapse" aria-label="${esc(t('collapse'))}">${ui('collapse-up', 32)}</button>
      <div class="av-row ${isVideo ? 'av-row--video' : 'av-row--origin'}">${items}</div>`;
  }

  function card() {
    const p = ex.focus && S.data.places.find((x) => x.id === ex.focus);
    if (!p) return '';
    const src = img(p);
    return `<a class="place-card" href="/place/${p.id}" data-go="/place/${p.id}">
      ${src ? `<span class="pc-img"><img src="${src}" alt=""></span>` : `<span class="pc-img thumb-none">${esc(L(p.name).slice(0, 1))}</span>`}
      <span class="pc-text">
        <span class="pc-title">${esc(L(p.name))}</span>
        <span class="pc-sub">${esc(videoSub(p, { compact: true }))}</span>
        <span class="pc-walk">${esc(walkText(p))}</span>
      </span>
      ${ui('icon-chevron-20', 20, 20, 'pc-chev')}
    </a>`;
  }

  function list() {
    const ps = visiblePlaces().sort((a, b) => a.walk - b.walk);
    if (!ps.length) return `<p class="empty">${esc(t(ex.mode === 'video' ? 'pickChefFirst' : 'pickOriginFirst'))}</p>`;
    if (ex.mode === 'origin') return ps.map(lineageRow).join('');
    return ps.map((p) => placeRow(p, { right: walkText(p) })).join('');
  }

  function refresh() {
    const vis = visiblePlaces();
    if (ex.focus && !vis.some((p) => p.id === ex.focus)) ex.focus = null;
    scr.dataset.view = ex.view;
    scr.classList.toggle('has-card', !!ex.focus && ex.view === 'map');
    scr.classList.toggle('collapsed', ex.collapsed);
    $('#mode-card', root).innerHTML = modeCard();
    $('#mode-card', root).hidden = ex.collapsed;
    $('#expand', root).hidden = !ex.collapsed;
    const vs = $('#view-switch', root);
    vs.innerHTML = ex.view === 'map' ? ui('icon-list', 20) : ui('icon-map', 20);
    vs.setAttribute('aria-label', t(ex.view === 'map' ? 'toList' : 'toMap'));
    $('#list', root).hidden = ex.view !== 'list';
    if (ex.view === 'list') $('#list', root).innerHTML = list();
    $('#card-slot', root).innerHTML = ex.view === 'map' ? card() : '';
    map.setPins(pins());
  }

  function toggleChef(id) {
    if (ex.chefs.has(id)) ex.chefs.delete(id);
    else {
      ex.chefs.add(id);
      if (!placesForChef(id).length) toast(t('noChefPlaces', { chef: L(chef(id).name) }));
    }
    refresh();
  }
  function toggleOrigin(id) {
    if (ex.origins.has(id)) ex.origins.delete(id);
    else {
      ex.origins.add(id);
      if (!placesForOrigin(id).length) toast(t('noOriginPlaces', { origin: L(origin(id).name) }));
    }
    refresh();
  }

  scr.addEventListener('click', (e) => {
    const m = e.target.closest('[data-mode]');
    if (m) { if (ex.mode !== m.dataset.mode) { ex.mode = m.dataset.mode; ex.focus = null; refresh(); } return; }
    const c = e.target.closest('[data-chef]');
    if (c) return toggleChef(c.dataset.chef);
    const o = e.target.closest('[data-origin]');
    if (o) return toggleOrigin(o.dataset.origin);
    const a = e.target.closest('[data-add]');
    if (a) return openAddSheet(a.dataset.add, refresh);
    if (e.target.closest('#collapse')) { ex.collapsed = true; refresh(); return; }
    if (e.target.closest('#expand')) { ex.collapsed = false; refresh(); return; }
    if (e.target.closest('#view-switch')) { ex.view = ex.view === 'map' ? 'list' : 'map'; refresh(); return; }
    if (e.target.closest('#locate')) { map.recenter(); return; }
    if (e.target.closest('#fab')) { S.book.from = null; go('/book'); }
  });

  refresh();
  return () => map.destroy();
}

// "셰프 추가" / "출신 추가" sheet
export function openAddSheet(kind, after) {
  const isChef = kind === 'chef';
  const followed = isChef ? S.follows.chefs : S.follows.origins;
  const pool = isChef ? [...S.data.chefs, ...S.data.chefSuggestions] : [...S.data.origins, ...S.data.originSuggestions];
  const rows = () => pool.map((x) => {
    const on = followed.includes(x.id);
    const letter = isChef ? L(x.initial) : x.initial;
    const sub = isChef ? t('chefCount', { n: placesForChef(x.id).length }) : L(x.about);
    return `<div class="add-row">
      <span class="avatar44 ${on ? '' : 'avatar44--off'}">${esc(letter)}</span>
      <span class="add-text"><span class="add-name">${esc(L(x.name))}</span><span class="add-sub">${esc(sub)}</span></span>
      <button type="button" class="chip-btn${on ? ' done' : ''}" data-follow="${x.id}" ${on ? 'disabled' : ''}>${esc(t(on ? 'added' : 'add'))}</button>
    </div>`;
  }).join('');
  const s = openSheet(`
    <h2 class="sheet-title">${esc(t(isChef ? 'addChefTitle' : 'addOriginTitle'))}</h2>
    <p class="sheet-sub">${esc(t(isChef ? 'addChefSub' : 'addOriginSub'))}</p>
    <div class="add-list" id="add-list">${rows()}</div>`, { cls: 'sheet--list' });
  s.el.addEventListener('click', (e) => {
    const b = e.target.closest('[data-follow]');
    if (!b) return;
    const id = b.dataset.follow;
    if (!followed.includes(id)) followed.push(id);
    saveFollows();
    const x = pool.find((y) => y.id === id);
    const name = L(x.name);
    toast(S.lang === 'ko' ? t('addedToast', { name, eul: eul(name) }) : t('addedToast', { name }));
    s.el.querySelector('#add-list').innerHTML = rows();
    after?.();
  });
}
