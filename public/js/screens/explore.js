// 탐색: brands on the map and the table request, half and half.
// Upper half (Figma 837:96 지도, 837:220 카드 접음, 837:346 핀 누름, 837:520 셰프 출신 탭, 837:616 A 레스토랑 누름, 837:728 핀 누름):
// brand cards for the chefs and kitchens you follow; every place tied to a picked brand carries that brand's mark,
// on its pin and on its row, so who vouches for what reads without lines. Lower half: the board's request steps
// (837:888 조건, 837:929 and 837:1021 고르기) moved onto the same screen, so finding places through a brand and
// asking them for a table show together (team, 2026-12-01).

import { S, t, L, chef, origin, followedChefs, followedOrigins, placesForChef, placesForOrigin, img, saveFollows, visiblePlaces, brandOf, brandsOf } from '../store.js';
import { esc, ui, toast, $, eul, keepFocus } from '../util.js';
import { mountMap } from '../map.js';
import { face } from '../glyphs.js';
import { navBar, bindLinks, videoSub, walkText, placeRow, lineageRow, openSheet, insetTop, setChrome } from '../ui.js';
import { go } from '../router.js';
import { candidates, condChips, editConditions, startRun, MAX } from './book.js';

export { visiblePlaces };

export const mapAt = (w) => [Math.round((w * 295) / 393), 350 - 46 + insetTop()];

// Picking a kitchen anywhere else (마이 tab, the chip on a place page, search) opens this map with its places pinned.
export function showOriginOnMap(id) {
  Object.assign(S.explore, { mode: 'origin', origins: new Set([id]), view: 'map', focus: null, collapsed: false });
}

// "백종원 영상 속 닭칼국수" or "A 레스토랑 출신 셰프", said for the brand the place is shown under
function brandSub(p, br) {
  if (!br) return videoSub(p, { compact: true });
  if (br.kind === 'origin') return t('fromOriginChef', { origin: L(br.item.name) });
  return t('inVideo', { who: L(S.lang === 'ko' ? br.item.name : br.item.short), dish: L(p.pin) });
}

export function explore(root) {
  setChrome();
  const ex = S.explore;
  const b = S.book;
  root.innerHTML = `<div class="scr scr-explore">
    <h1 class="sr-only">${esc(t('navExplore'))}</h1>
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
    <div id="card-slot"></div>
    <section class="sheet sheet--ask" aria-labelledby="ask-title">
      <div class="grabber"></div>
      <div class="list-head"><h2 class="sec-title" id="ask-title">${esc(t('askTitle'))}</h2><span class="list-count" id="count" aria-live="polite"></span></div>
      <div class="cond cond--sheet" id="cond"></div>
      <div class="cand-list" id="cands"></div>
      <div class="cta-fade"><button type="button" class="btn btn-1" id="ask"></button></div>
    </section>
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

  function pins(cands) {
    return cands.map((p) => ({
      id: p.id,
      at: p.pinAt || p.at,
      label: L(p.pin),
      marks: brandsOf(p),
      state: b.picks.includes(p.id) ? 'fill' : ex.focus === p.id ? 'view' : 'base',
    }));
  }

  // A brand card: the brand's mark (the same one its places carry), its name and who it is.
  const brandCard = (kind, x, on) => `<button type="button" class="brand-card${on ? ' on' : ''}" aria-pressed="${on}" data-${kind}="${x.id}">
      <span class="mark mark--lg">${face(x.icon, esc(kind === 'chef' ? L(x.initial) : x.initial))}</span>
      <span class="brand-text"><span class="brand-name">${esc(L(kind === 'chef' && S.lang !== 'ko' ? x.short : x.name))}</span><span class="brand-sub">${esc(L(x.about))}</span></span>
    </button>`;
  const addCard = (kind) => `<button type="button" class="brand-card brand-card--add" data-add="${kind}">
      <span class="mark mark--lg mark--add" aria-hidden="true">+</span>
      <span class="brand-text"><span class="brand-name">${esc(t(kind === 'chef' ? 'addChef' : 'addOrigin'))}</span></span>
    </button>`;

  function modeCard() {
    const isVideo = ex.mode === 'video';
    const items = isVideo
      ? followedChefs().map((c) => brandCard('chef', c, ex.chefs.has(c.id))).join('') + addCard('chef')
      : followedOrigins().map((o) => brandCard('origin', o, ex.origins.has(o.id))).join('') + addCard('origin');
    return `<div class="seg">
        <button type="button" class="seg-item${isVideo ? ' on' : ''}" aria-pressed="${isVideo}" data-mode="video">${esc(t('modeVideo'))}</button>
        <button type="button" class="seg-item${!isVideo ? ' on' : ''}" aria-pressed="${!isVideo}" data-mode="origin">${esc(t('modeOrigin'))}</button>
      </div>
      <button type="button" class="collapse" id="collapse" aria-label="${esc(t('collapse'))}">${ui('collapse-up', 32)}</button>
      <div class="brand-row">${items}</div>`;
  }

  function card() {
    const p = ex.focus && S.data.places.find((x) => x.id === ex.focus);
    if (!p) return '';
    const src = img(p);
    return `<a class="place-card" href="/place/${p.id}" data-go="/place/${p.id}">
      ${src ? `<span class="pc-img"><img src="${src}" alt=""></span>` : `<span class="pc-img thumb-none">${face(p.icon, esc(L(p.name).slice(0, 1)))}</span>`}
      <span class="pc-text">
        <span class="pc-title">${esc(L(p.name))}</span>
        <span class="pc-sub">${esc(brandSub(p, brandOf(p)))}</span>
        <span class="pc-walk">${esc(walkText(p))}</span>
      </span>
      ${ui('icon-chevron-20', 20, 20, 'pc-chev')}
    </a>`;
  }

  // the list button: the same places with each chef's career and source (full screen)
  function list() {
    const ps = visiblePlaces().sort((a, c) => a.walk - c.walk);
    if (!ps.length) return `<p class="empty">${esc(t(ex.mode === 'video' ? 'pickChefFirst' : 'pickOriginFirst'))}</p>`;
    if (ex.mode === 'origin') return ps.map(lineageRow).join('');
    return ps.map((p) => placeRow(p, { right: walkText(p) })).join('');
  }

  // lower half: the places above, to pick up to three and ask at once
  function askHalf(cands) {
    b.picks = b.picks.filter((id) => cands.some((p) => p.id === id));
    const n = b.picks.length;
    $('#count', root).textContent = n ? t('nSelected', { n }) : '';
    $('#cond', root).innerHTML = condChips();
    $('#cands', root).innerHTML = cands.length
      ? cands.map((p) => {
        const brs = brandsOf(p);
        return placeRow(p, { sub: brandSub(p, brs[0]), marks: brs, right: walkText(p, b.range), radio: b.picks.includes(p.id), href: false });
      }).join('')
      : `<p class="empty">${esc(t(ex.mode === 'video' ? 'pickChefFirst' : 'pickOriginFirst'))}</p>`;
    const ask = $('#ask', root);
    ask.disabled = n === 0;
    ask.textContent = n === 0 ? t('pickPlaces') : (S.lang === 'en' && n > 1 ? t('askNs', { n }) : t('askN', { n }));
  }

  let rowMode = null;
  const refresh = () => keepFocus(root, draw);
  function draw() {
    const cands = candidates();
    if (ex.focus && !cands.some((p) => p.id === ex.focus)) ex.focus = null;
    scr.dataset.view = ex.view;
    scr.classList.toggle('has-card', !!ex.focus && ex.view === 'map');
    scr.classList.toggle('collapsed', ex.collapsed);
    // the brand row keeps its scroll across redraws; on a new mode it opens at the first picked brand
    const keep = rowMode === ex.mode ? $('#mode-card .brand-row', root)?.scrollLeft : null;
    $('#mode-card', root).innerHTML = modeCard();
    $('#mode-card', root).hidden = ex.collapsed;
    const row = $('#mode-card .brand-row', root);
    if (row && !ex.collapsed) {
      const on = row.querySelector('.brand-card.on');
      if (keep != null) row.scrollLeft = keep;
      else if (on && on.offsetLeft + on.offsetWidth > row.clientWidth) row.scrollLeft = on.offsetLeft - 20;
      rowMode = ex.mode;
    }
    $('#expand', root).hidden = !ex.collapsed;
    const vs = $('#view-switch', root);
    vs.innerHTML = ex.view === 'map' ? ui('icon-list', 20) : ui('icon-map', 20);
    vs.setAttribute('aria-label', t(ex.view === 'map' ? 'toList' : 'toMap'));
    $('#list', root).hidden = ex.view !== 'list';
    if (ex.view === 'list') $('#list', root).innerHTML = list();
    $('#card-slot', root).innerHTML = ex.view === 'map' ? card() : '';
    askHalf(cands);
    map.setPins(pins(cands));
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
  function togglePick(id) {
    const i = b.picks.indexOf(id);
    if (i >= 0) b.picks.splice(i, 1);
    else if (b.picks.length >= MAX) { toast(t('maxThree')); return; }
    else b.picks.push(id);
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
    const r = e.target.closest('[data-row]');
    if (r) return togglePick(r.dataset.row);
    if (e.target.closest('[data-edit]')) { editConditions(refresh); return; }
    if (e.target.closest('#ask')) { if (b.picks.length) { startRun(); go('/book/wait'); } return; }
    // collapse and expand hand the keyboard to each other
    if (e.target.closest('#collapse')) { ex.collapsed = true; refresh(); $('#expand', root).focus({ preventScroll: true }); return; }
    if (e.target.closest('#expand')) { ex.collapsed = false; refresh(); $('#collapse', root)?.focus({ preventScroll: true }); return; }
    if (e.target.closest('#view-switch')) { ex.view = ex.view === 'map' ? 'list' : 'map'; refresh(); return; }
    if (e.target.closest('#locate')) map.recenter();
  });

  refresh();
  // /book opens the conditions over this screen
  if (b.openWhen) { b.openWhen = false; editConditions(refresh); }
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
      <span class="avatar44 ${on ? '' : 'avatar44--off'}">${face(x.icon, esc(letter))}</span>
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
    // the pressed button turns into a disabled "추가됨", so the keyboard moves on to the next one
    keepFocus(document.getElementById('app'), () => {
      s.el.querySelector('#add-list').innerHTML = rows();
      after?.();
    }, () => s.el.querySelector('.chip-btn:not(:disabled)') || s.el);
  });
}
