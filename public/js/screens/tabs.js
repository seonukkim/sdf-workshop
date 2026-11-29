// Screens Figma does not draw (home, bookings, me, search, alumni list), built from the same components.

import { S, t, L, place, origin, followedChefs, followedOrigins, placesForChef, placesForOrigin, videoPlaces, img, setLang } from '../store.js';
import { esc, ui, $ } from '../util.js';
import { navBar, bindLinks, placeRow, lineageRow, walkText, avatar40, setChrome } from '../ui.js';
import { go, back } from '../router.js';
import { summaryCard, bindStoreActions, bookingTime, cancelBookingFlow } from './book.js';
import { openAddSheet } from './explore.js';

function bookingCard(bk) {
  const p = place(bk.placeId);
  const src = img(p);
  return `<a class="bk-card" href="/bookings" data-go="/bookings">
    ${src ? `<span class="ans-thumb"><img src="${src}" alt=""></span>` : `<span class="ans-thumb thumb-none">${esc(L(p.name).slice(0, 1))}</span>`}
    <span class="ans-text"><span class="ans-name">${esc(L(p.name))}</span><span class="ans-sub">${esc(bookingTime(bk))}, ${esc(S.lang === 'ko' ? `${bk.party}명` : `${bk.party} people`)}</span><span class="ans-yes">${esc(t('confirmed'))}</span></span>
    ${ui('icon-chevron-20', 20, 20, 'pc-chev')}
  </a>`;
}

// ---------------------------------------------------------------- 홈
export function home(root) {
  setChrome();
  const near = videoPlaces().filter((p) => p.videos.some((v) => S.follows.chefs.includes(v.chef))).sort((a, b) => a.walk - b.walk);
  const origins = followedOrigins().filter((o) => placesForOrigin(o.id).length);
  root.innerHTML = `<div class="scr scr-tab">
    <div class="page">
      <header class="page-head"><h1 class="page-title">${esc(t('homeTitle'))}</h1><p class="page-sub">${esc(t('homeSub', { name: S.lang === 'ko' ? '선혁' : 'Seonhyeok' }))}</p></header>
      ${S.booking ? `<section class="sec"><h2 class="sec-title">${esc(t('todayBooking'))}</h2>${bookingCard(S.booking)}</section>` : ''}
      <section class="sec"><h2 class="sec-title">${esc(t('nearbyVideo'))}</h2><div class="rows">${near.map((p) => placeRow(p, { right: walkText(p) })).join('')}</div></section>
      ${origins.map((o) => `<section class="sec"><div class="sec-head"><h2 class="sec-title">${esc(t('originPlaces', { origin: L(o.name) }))}</h2><a class="sec-link" href="/origin/${o.id}" data-go="/origin/${o.id}">${esc(t('seeAll'))}</a></div><div class="rows">${placesForOrigin(o.id).sort((a, b) => a.walk - b.walk).slice(0, 3).map(lineageRow).join('')}</div></section>`).join('')}
    </div>
    ${navBar('home')}
  </div>`;
  bindLinks(root);
  return null;
}

// ---------------------------------------------------------------- 예약
export function bookings(root) {
  setChrome();
  const bk = S.booking;
  root.innerHTML = `<div class="scr scr-tab">
    <div class="page">
      <header class="page-head"><h1 class="page-title">${esc(t('bookingsTitle'))}</h1></header>
      ${bk ? `<section class="sec">
          <div class="sec-head"><h2 class="sec-title">${esc(L(place(bk.placeId).name))}</h2><span class="status-chip">${esc(t('confirmed'))}</span></div>
          ${summaryCard(bk)}
          <button type="button" class="text-btn" id="cancel">${esc(t('cancelBooking'))}</button>
        </section>`
      : `<div class="empty-state">
          <h2 class="sec-title">${esc(t('noBookings'))}</h2>
          <p class="page-sub">${esc(t('noBookingsSub'))}</p>
          <button type="button" class="fab fab--inline" data-go="/book">${ui('icon-bolt', 18)}<span>${esc(t('bookCta'))}</span></button>
        </div>`}
    </div>
    ${navBar('bookings')}
  </div>`;
  bindLinks(root);
  bindStoreActions(root);
  root.addEventListener('click', (e) => { if (e.target.closest('#cancel')) cancelBookingFlow(() => bookings(root)); });
  return null;
}

// ---------------------------------------------------------------- 마이
export function me(root) {
  setChrome();
  const cs = followedChefs();
  const os = followedOrigins();
  root.innerHTML = `<div class="scr scr-tab">
    <div class="page">
      <header class="me-head">
        <img class="me-photo" src="/img/persona/seonhyeok-400.webp" alt="" width="56" height="56">
        <div><h1 class="me-name">${esc(S.lang === 'ko' ? '선혁' : 'Seonhyeok')}</h1><p class="page-sub">${esc(t('meFollow', { a: cs.length, b: os.length }))}</p></div>
      </header>
      <section class="sec">
        <h2 class="sec-title">${esc(t('followChefs'))}</h2>
        <div class="av-row av-row--wrap">${cs.map((c) => avatar40({ letter: L(c.initial), on: true, label: L(S.lang === 'ko' ? c.name : c.short), attrs: `data-chef="${c.id}"` })).join('')}${avatar40({ add: true, label: t('addChef'), attrs: 'data-add="chef"' })}</div>
      </section>
      <section class="sec">
        <h2 class="sec-title">${esc(t('followOrigins'))}</h2>
        <div class="av-row av-row--wrap av-row--origin">${os.map((o) => avatar40({ letter: o.initial, on: true, label: L(o.name), attrs: `data-origin="${o.id}"` })).join('')}${avatar40({ add: true, label: t('addOrigin'), attrs: 'data-add="origin"' })}</div>
      </section>
      <section class="sec">
        <h2 class="sec-title">${esc(t('forOwners'))}</h2>
        <div class="rows">
          <a class="row row--div" href="/owner" data-go="/owner"><span class="thumb thumb-icon">${ui('tmc-icon-28', 28)}</span><span class="row-text"><span class="row-name">${esc(t('ownerDmRow'))}</span><span class="row-sub"><span class="row-sub-text">${esc(t('ownerDmSub'))}</span></span></span>${ui('icon-chevron-20', 20, 20, 'row-chev')}</a>
          <a class="row" href="/owner/profile" data-go="/owner/profile"><span class="thumb thumb-icon"><span class="avatar44 avatar44--sm">${esc(S.lang === 'ko' ? '송' : 'S')}</span></span><span class="row-text"><span class="row-name">${esc(t('ownerCareerRow'))}</span><span class="row-sub"><span class="row-sub-text">${esc(t('ownerCareerSub'))}</span></span></span>${ui('icon-chevron-20', 20, 20, 'row-chev')}</a>
        </div>
      </section>
      <section class="sec">
        <h2 class="sec-title">${esc(t('language'))}</h2>
        <div class="opts"><button type="button" class="opt${S.lang === 'ko' ? ' on' : ''}" data-lang="ko">한국어</button><button type="button" class="opt${S.lang === 'en' ? ' on' : ''}" data-lang="en">English</button></div>
      </section>
      <p class="about">${esc(t('aboutText'))}<br>${esc(t('credit'))}<br><a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">${esc(t('osm'))}</a></p>
    </div>
    ${navBar('me')}
  </div>`;
  bindLinks(root);
  root.addEventListener('click', (e) => {
    const l = e.target.closest('[data-lang]');
    if (l) { setLang(l.dataset.lang); return; }
    const c = e.target.closest('[data-chef]');
    if (c) { S.explore.mode = 'video'; S.explore.chefs = new Set([c.dataset.chef]); S.explore.focus = null; go('/'); return; }
    const o = e.target.closest('[data-origin]');
    if (o) { go('/origin/' + o.dataset.origin); return; }
    const a = e.target.closest('[data-add]');
    if (a) openAddSheet(a.dataset.add, () => me(root));
  });
  return null;
}

// ---------------------------------------------------------------- 검색
export function search(root) {
  setChrome();
  root.innerHTML = `<div class="scr scr-search">
    <header class="search-head">
      <button type="button" class="head-back" id="back" aria-label="${esc(t('back'))}">${ui('icon-back-22', 22)}</button>
      <label class="search search--field">${ui('icon-search', 20)}<input id="q" type="search" placeholder="${esc(t('search'))}" autocomplete="off" enterkeyhint="search"></label>
    </header>
    <div class="page page--search" id="results"></div>
  </div>`;
  const q = $('#q', root);
  const words = S.lang === 'ko' ? ['백종원', 'A 레스토랑', '닭칼국수', '비스트로 송'] : ['Paik', 'Restaurant A', 'Kalguksu', 'Bistro Song'];

  function results(term) {
    const s = term.trim().toLowerCase();
    if (!s) {
      return `<section class="sec"><h2 class="sec-title">${esc(t('tryWords'))}</h2><div class="opts opts--wrap">${words.map((w) => `<button type="button" class="opt" data-q="${esc(w)}">${esc(w)}</button>`).join('')}</div></section>`;
    }
    const has = (o) => o && Object.values(o).some((v) => String(v).toLowerCase().includes(s));
    const chefs = followedChefs().filter((c) => has(c.name) || has(c.short));
    const origins = followedOrigins().filter((o) => has(o.name));
    const places = S.data.places.filter((p) => has(p.name) || has(p.pin) || has(p.kind) || has(p.chef?.name) || p.menu.some((m) => has(m.name)));
    if (!chefs.length && !origins.length && !places.length) return `<p class="empty">${esc(t('nothing'))}</p>`;
    let html = '';
    if (chefs.length) html += `<section class="sec"><h2 class="sec-title">${esc(t('g_chefs'))}</h2><div class="rows">${chefs.map((c) => `<button type="button" class="row row--div" data-chef="${c.id}"><span class="thumb thumb-icon"><span class="avatar44">${esc(L(c.initial))}</span></span><span class="row-text"><span class="row-name">${esc(L(c.name))}</span><span class="row-sub"><span class="row-sub-text">${esc(t('chefCount', { n: placesForChef(c.id).length }))}</span></span></span></button>`).join('')}</div></section>`;
    if (origins.length) html += `<section class="sec"><h2 class="sec-title">${esc(t('g_origins'))}</h2><div class="rows">${origins.map((o) => `<button type="button" class="row row--div" data-origin="${o.id}"><span class="thumb thumb-icon"><span class="avatar44">${esc(o.initial)}</span></span><span class="row-text"><span class="row-name">${esc(L(o.name))}</span><span class="row-sub"><span class="row-sub-text">${esc(t('originCount', { n: placesForOrigin(o.id).length }))}</span></span></span></button>`).join('')}</div></section>`;
    if (places.length) html += `<section class="sec"><h2 class="sec-title">${esc(t('g_places'))}</h2><div class="rows">${places.map((p) => placeRow(p, { right: walkText(p) })).join('')}</div></section>`;
    return html;
  }
  const paint = () => { $('#results', root).innerHTML = results(q.value); };
  q.addEventListener('input', paint);
  bindLinks(root);
  root.addEventListener('click', (e) => {
    if (e.target.closest('#back')) { back('/'); return; }
    const w = e.target.closest('[data-q]');
    if (w) { q.value = w.dataset.q; paint(); return; }
    const c = e.target.closest('[data-chef]');
    if (c) { S.explore.mode = 'video'; S.explore.chefs.add(c.dataset.chef); S.explore.view = 'map'; S.explore.focus = null; go('/'); return; }
    const o = e.target.closest('[data-origin]');
    if (o) { S.explore.mode = 'origin'; S.explore.origins.add(o.dataset.origin); S.explore.view = 'map'; S.explore.focus = null; go('/'); }
  });
  paint();
  setTimeout(() => q.focus({ preventScroll: true }), 60);
  return null;
}

// ---------------------------------------------------------------- 출신 가게 목록 (A 레스토랑 출신)
export function originList(root, id) {
  const o = origin(id);
  if (!o) { go('/', { replace: true }); return null; }
  setChrome();
  const ps = placesForOrigin(id).sort((a, b) => a.walk - b.walk);
  root.innerHTML = `<div class="scr scr-plain">
    <header class="plain-head">
      <button type="button" class="head-back" id="back" aria-label="${esc(t('back'))}">${ui('icon-back-22', 22)}</button>
      <div class="plain-titles"><h1 class="head-title">${esc(t('originTitle', { origin: L(o.name) }))}</h1><p class="plain-sub">${esc(t('originSub', { about: L(o.about), n: ps.length }))}</p></div>
    </header>
    <div class="page page--plain">
      <div class="rows">${ps.length ? ps.map(lineageRow).join('') : `<p class="empty">${esc(t('noOriginYet'))}</p>`}</div>
      ${ps.length ? `<button type="button" class="btn-line btn-line--full" id="map">${ui('icon-map', 20)}<span>${esc(t('seeOnMap'))}</span></button>` : ''}
    </div>
  </div>`;
  bindLinks(root);
  root.addEventListener('click', (e) => {
    if (e.target.closest('#back')) { back('/'); return; }
    if (e.target.closest('#map')) {
      S.explore.mode = 'origin';
      S.explore.origins = new Set([id]);
      S.explore.view = 'map';
      S.explore.focus = null;
      S.explore.collapsed = false;
      go('/');
    }
  });
  return null;
}

