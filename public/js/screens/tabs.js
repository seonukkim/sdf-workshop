// Home and chef management from Figma v9 (1464:2 패스 D 홈 셰프 소식, 1261:2 셰프 관리), and the screens Figma does
// not draw (bookings, me, search, the list of chef updates), built from the same components.

import { S, t, L, place, followedChefs, followedOrigins, followedCooks, placesForChef, placesForOrigin, videoPlaces, allOrigins, updates, img, setLang, saveFollows } from '../store.js';
import { esc, ui, $, $$, keepFocus } from '../util.js';
import { navBar, bindLinks, placeRow, lineageRow, walkText, videoSub, avatar40, setChrome, syncInert, focusHeading } from '../ui.js';
import { go, back } from '../router.js';
import { glyph, face } from '../glyphs.js';
import { summaryCard, storeActions, bindStoreActions, bookingTime, bookingClock, cancelBookingFlow } from './book.js';
import { addFlow, showOriginOnMap } from './explore.js';
import { newsRow } from './pass.js';

const partyOf = (n) => (S.lang === 'ko' ? `${n}명` : `${n} ${n === 1 ? 'person' : 'people'}`);
const HOME_VIDEOS = ['eonyang-dak-kalguksu', 'neungi-baeksuk-guyeong', 'ilpum-jangeo'];

// "편집 >" and "지도에서 보기 >" next to a section title
const secLink = (label, href, tight = false) => `<a class="home-link${tight ? ' home-link--tight' : ''}" href="${href}" data-go="${href}">${esc(label)}${ui('icon-chevron-16', 16)}</a>`;

// ---------------------------------------------------------------- 홈 (Figma 1464:2, which is 1261:63 with 셰프 소식)
export function home(root) {
  setChrome();
  const bk = S.booking;
  const chefs = followedChefs();
  const cooks = followedCooks();
  const news = updates();
  const followed = new Set(S.follows.chefs);
  // the three cards Figma draws come first, in its order (1464:2: 언양닭칼국수, 능이와백숙, 일품장어), then the rest
  const rank = (p) => { const i = HOME_VIDEOS.indexOf(p.id); return i < 0 ? HOME_VIDEOS.length + S.data.places.indexOf(p) : i; };
  const visited = videoPlaces().filter((p) => p.id !== bk?.placeId && p.videos.some((v) => followed.has(v.chef))).sort((a, b) => rank(a) - rank(b));
  // every kitchen with places nearby, as Figma draws A and F (F is not in the map's kitchen row)
  const origins = allOrigins().filter((o) => placesForOrigin(o.id).length);
  const bp = bk && place(bk.placeId);
  const bsrc = bp && img(bp);
  root.innerHTML = `<div class="scr scr-tab">
    <div class="page page--home">
      <header class="home-head">${ui('tmc-icon-28', 28)}<h1 class="home-brand">TrustMyChef</h1></header>
      ${bk ? `<section class="bk-hero">
        <a class="bk-hero-main" href="/bookings" data-go="/bookings">
          <span class="bk-hero-text"><span class="bk-label">${esc(t('homeBooked'))}</span><span class="bk-name">${esc(L(bp.name))}</span><span class="bk-when">${esc(t('arriveBy', { time: bookingClock(bk), party: partyOf(bk.party) }))}</span></span>
          ${bsrc ? `<span class="bk-photo"><img src="${bsrc}" alt=""></span>` : `<span class="bk-photo thumb-none">${face(bp.icon, esc(L(bp.name).slice(0, 1)))}</span>`}
        </a>
        ${storeActions(bp)}
      </section>` : ''}
      ${chefs.length || cooks.length ? `<section class="home-sec">
        <div class="home-sec-head"><h2 class="home-title">${esc(t('myChefs'))}</h2>${secLink(t('edit'), '/chefs')}</div>
        <div class="mychefs">${chefs.map((c) => `<button type="button" class="mychef" data-chef="${c.id}"><span class="mychef-c">${face(c.icon, esc(L(c.initial)))}</span><span class="mychef-n">${esc(L(S.lang === 'ko' ? c.name : c.short))}</span></button>`).join('')}${cooks.map((c) => `<a class="mychef" href="/place/${c.place}" data-go="/place/${c.place}"><span class="mychef-c">${esc(L(c.initial))}</span><span class="mychef-n">${esc(L(c.short))}</span></a>`).join('')}</div>
      </section>` : ''}
      ${news.length ? `<section class="home-sec">
        <div class="home-sec-head"><h2 class="home-title">${esc(t('chefUpdates'))}</h2>${secLink(t('seeAll'), '/news')}</div>
        <div class="news-rows">${news.slice(0, 2).map(newsRow).join('')}</div>
      </section>` : ''}
      ${visited.length ? `<section class="home-sec">
        <div class="home-sec-head"><h2 class="home-title">${esc(t('whereChefsAte'))}</h2><button type="button" class="home-link" id="see-all">${esc(t('seeAll'))}${ui('icon-chevron-16', 16)}</button></div>
        <div class="vrow-wrap"><div class="vrow">${visited.map(videoCard).join('')}</div></div>
      </section>` : ''}
      ${origins.map((o) => `<section class="home-sec home-sec--origin">
        <div class="home-sec-head home-sec-head--origin"><h2 class="home-title home-title--origin">${esc(t('originPlaces', { origin: L(o.name) }))}</h2>${secLink(t('seeOnMap'), `/origin/${o.id}`, true)}</div>
        <div class="lrows">${placesForOrigin(o.id).sort((a, b) => a.walk - b.walk).slice(0, 3).map(lineageRow).join('')}</div>
      </section>`).join('')}
    </div>
    ${navBar('home')}
  </div>`;
  bindLinks(root);
  bindStoreActions(root);
  $('.scr', root).addEventListener('click', (e) => {
    const c = e.target.closest('[data-chef]');
    if (c) { Object.assign(S.explore, { mode: 'video', chefs: new Set([c.dataset.chef]), focus: null, view: 'map', collapsed: false }); go('/'); return; }
    // 전체 보기: the places from every chef you follow, as the map's list
    if (e.target.closest('#see-all')) { Object.assign(S.explore, { mode: 'video', chefs: new Set(S.follows.chefs), focus: null, view: 'list', collapsed: false }); go('/'); }
  });
  return null;
}

// a horizontal video card: the still with a play mark, the place, who recommended it
function videoCard(p) {
  const src = img(p);
  return `<a class="vcard" href="/place/${p.id}" data-go="/place/${p.id}">
    <span class="vcard-still">${src ? `<img src="${src}" alt="" loading="lazy">` : ''}<span class="vcard-play" aria-hidden="true">${ui('icon-play', 12, 12, 'vcard-play-i')}</span></span>
    <span class="vcard-title">${esc(L(p.name))}</span>
    <span class="vcard-sub">${esc(videoSub(p))}</span>
  </a>`;
}

// ---------------------------------------------------------------- 셰프 관리 (Figma 1261:2)
export function chefs(root) {
  setChrome();
  root.innerHTML = `<div class="scr scr-chefs">
    <header class="chefs-head">
      <button type="button" class="head-back" id="back" aria-label="${esc(t('back'))}">${ui('icon-back-22', 22)}</button>
      <h1 class="chefs-title">${esc(t('myChefs'))}</h1>
    </header>
    <div class="page page--chefs" id="list"></div>
  </div>`;
  const row = (c, inner, kind) => `<div class="chef-row">
        <span class="mychef-c">${inner}</span>
        <span class="chef-row-n">${esc(L(c.name))}</span>
        <button type="button" class="btn-sm" data-remove="${c.id}" data-kind="${kind}" aria-label="${esc(`${t('remove')}: ${L(c.name)}`)}">${esc(t('remove'))}</button>
      </div>`;
  function paint() {
    $('#list', root).innerHTML = `${followedChefs().map((c) => row(c, face(c.icon, esc(L(c.initial))), 'chef')).join('')}${followedCooks().map((c) => row(c, esc(L(c.initial)), 'cook')).join('')}
      <button type="button" class="btn-add" data-add="chef">${esc(t('addChefBtn'))}</button>`;
  }
  root.addEventListener('click', (e) => {
    if (e.target.closest('#back')) { back('/home'); return; }
    const r = e.target.closest('[data-remove]');
    if (r) {
      const id = r.dataset.remove;
      if (r.dataset.kind === 'cook') S.follows.cooks = (S.follows.cooks || []).filter((x) => x !== id);
      else { S.follows.chefs = S.follows.chefs.filter((x) => x !== id); S.explore.chefs.delete(id); }
      saveFollows();
      // the next row's 삭제 takes the keyboard, or the add button after the last one
      keepFocus(root, paint, () => $('[data-remove]', root) || $('[data-add]', root));
      return;
    }
    if (e.target.closest('[data-add]')) addFlow('chef', () => keepFocus(root, paint));
  });
  paint();
  return null;
}

// ---------------------------------------------------------------- 셰프 소식 목록 (전체 보기 on Home)
export function newsList(root) {
  setChrome();
  const news = updates();
  root.innerHTML = `<div class="scr scr-chefs">
    <header class="chefs-head">
      <button type="button" class="head-back" id="back" aria-label="${esc(t('back'))}">${ui('icon-back-22', 22)}</button>
      <h1 class="chefs-title">${esc(t('chefUpdates'))}</h1>
    </header>
    <div class="page page--chefs">${news.length ? `<div class="news-rows news-rows--page">${news.map(newsRow).join('')}</div>` : `<p class="empty">${esc(t('noNews'))}</p>`}</div>
  </div>`;
  bindLinks(root);
  root.addEventListener('click', (e) => { if (e.target.closest('#back')) back('/home'); });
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
  // on the screen, not the root: the screen redraws itself after a cancel
  $('.scr', root).addEventListener('click', (e) => { if (e.target.closest('#cancel')) cancelBookingFlow(() => { bookings(root); focusHeading(root); }); });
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
        <div class="av-row av-row--wrap">${cs.map((c) => avatar40({ face: face(c.icon, esc(L(c.initial))), on: true, label: L(S.lang === 'ko' ? c.name : c.short), attrs: `data-chef="${c.id}"` })).join('')}${avatar40({ add: true, label: t('addChef'), attrs: 'data-add="chef"' })}</div>
      </section>
      <section class="sec">
        <h2 class="sec-title">${esc(t('followOrigins'))}</h2>
        <div class="av-row av-row--wrap av-row--origin">${os.map((o) => avatar40({ face: face(o.icon, esc(o.initial)), on: true, label: L(o.name), attrs: `data-origin="${o.id}"` })).join('')}${avatar40({ add: true, label: t('addOrigin'), attrs: 'data-add="origin"' })}</div>
      </section>
      <section class="sec">
        <h2 class="sec-title">${esc(t('forOwners'))}</h2>
        <div class="rows">
          <a class="row row--div" href="/owner" data-go="/owner"><span class="thumb thumb-icon">${ui('tmc-icon-28', 28)}</span><span class="row-text"><span class="row-name">${esc(t('ownerDmRow'))}</span><span class="row-sub"><span class="row-sub-text">${esc(t('ownerDmSub'))}</span></span></span>${ui('icon-chevron-20', 20, 20, 'row-chev')}</a>
          <a class="row row--div" href="/owner/profile" data-go="/owner/profile"><span class="thumb thumb-icon"><span class="avatar44 avatar44--sm">${esc(t('songInitial'))}</span></span><span class="row-text"><span class="row-name">${esc(t('ownerCareerRow'))}</span><span class="row-sub"><span class="row-sub-text">${esc(t('ownerCareerSub'))}</span></span></span>${ui('icon-chevron-20', 20, 20, 'row-chev')}</a>
          <a class="row" href="/owner/news" data-go="/owner/news"><span class="thumb thumb-icon"><span class="avatar44 avatar44--sm">${esc(t('songInitial'))}</span></span><span class="row-text"><span class="row-name">${esc(t('ownerNewsRow'))}</span><span class="row-sub"><span class="row-sub-text">${esc(t('ownerNewsSub'))}</span></span></span>${ui('icon-chevron-20', 20, 20, 'row-chev')}</a>
        </div>
      </section>
      <section class="sec">
        <h2 class="sec-title">${esc(t('language'))}</h2>
        <div class="opts"><button type="button" class="opt${S.lang === 'ko' ? ' on' : ''}" aria-pressed="${S.lang === 'ko'}" lang="ko" data-lang="ko">한국어</button><button type="button" class="opt${S.lang === 'en' ? ' on' : ''}" aria-pressed="${S.lang === 'en'}" lang="en" data-lang="en">English</button></div>
      </section>
      <p class="about">${esc(t('aboutText'))}<br>${esc(t('credit'))}<br><a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">${esc(t('osm'))}</a></p>
    </div>
    ${navBar('me')}
  </div>`;
  bindLinks(root);
  // on the screen, not the root: the screen redraws itself after a follow is added
  $('.scr', root).addEventListener('click', (e) => {
    const l = e.target.closest('[data-lang]');
    if (l) { setLang(l.dataset.lang); return; }
    const c = e.target.closest('[data-chef]');
    if (c) { S.explore.mode = 'video'; S.explore.chefs = new Set([c.dataset.chef]); S.explore.focus = null; go('/'); return; }
    const o = e.target.closest('[data-origin]');
    if (o) { showOriginOnMap(o.dataset.origin); go('/'); return; }
    const a = e.target.closest('[data-add]');
    // the page redraws under the open sheet, which stays open (before, the redraw removed it after one add)
    if (a) addFlow(a.dataset.add, () => { const layers = $$('.sheet-layer', root); me(root); root.append(...layers); syncInert(root); });
  });
  return null;
}

// ---------------------------------------------------------------- 검색
export function search(root) {
  setChrome();
  root.innerHTML = `<div class="scr scr-search">
    <header class="search-head">
      <button type="button" class="head-back" id="back" aria-label="${esc(t('back'))}">${ui('icon-back-22', 22)}</button>
      <label class="search search--field">${ui('icon-search', 20)}<input id="q" type="search" placeholder="${esc(t('search'))}" aria-label="${esc(t('search'))}" autocomplete="off" enterkeyhint="search"></label>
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
    const fChefs = followedChefs().filter((c) => has(c.name) || has(c.short));
    const fOrigins = followedOrigins().filter((o) => has(o.name));
    const places = S.data.places.filter((p) => has(p.name) || has(p.pin) || has(p.kind) || has(p.chef?.name) || p.menu.some((m) => has(m.name)));
    if (!fChefs.length && !fOrigins.length && !places.length) return `<p class="empty">${esc(t('nothing'))}</p>`;
    let html = '';
    if (fChefs.length) html += `<section class="sec"><h2 class="sec-title">${esc(t('g_chefs'))}</h2><div class="rows">${fChefs.map((c) => `<button type="button" class="row row--div" data-chef="${c.id}"><span class="thumb thumb-icon"><span class="avatar44">${face(c.icon, esc(L(c.initial)))}</span></span><span class="row-text"><span class="row-name">${esc(L(c.name))}</span><span class="row-sub"><span class="row-sub-text">${esc(t('chefCount', { n: placesForChef(c.id).length }))}</span></span></span></button>`).join('')}</div></section>`;
    if (fOrigins.length) html += `<section class="sec"><h2 class="sec-title">${esc(t('g_origins'))}</h2><div class="rows">${fOrigins.map((o) => `<button type="button" class="row row--div" data-origin="${o.id}"><span class="thumb thumb-icon"><span class="avatar44">${face(o.icon, esc(o.initial))}</span></span><span class="row-text"><span class="row-name">${esc(L(o.name))}</span><span class="row-sub"><span class="row-sub-text">${esc(t('originCount', { n: placesForOrigin(o.id).length }))}</span></span></span></button>`).join('')}</div></section>`;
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
    if (o) { showOriginOnMap(o.dataset.origin); go('/'); }
  });
  paint();
  setTimeout(() => q.focus({ preventScroll: true }), 60);
  return null;
}
