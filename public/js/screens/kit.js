// 셰프 밀키트. Not on the Figma board: the team's business model idea (the ingredients a chef uses at the
// restaurant plus the chef's recipe, for diners who follow that chef's kitchen). Laid out like a quick commerce
// product page (photo, price, how to get it, quantity, more kits from the same kitchen) and built from the
// board's parts: place page hero, chef card, menu rows, options, stepper, booking card and the done screen.
// Picks come only from the kitchens the diner follows, never from payment. Nothing is sold or sent.

import { S, t, L, place, chefOf, originsOf, origin, kitsForOrigins, img, lsGet, lsSet } from '../store.js';
import { esc, ui, $, ga, eul, seoulNow } from '../util.js';
import { bindLinks, chefBlock, price, setChrome, openSheet } from '../ui.js';
import { go, back } from '../router.js';

const GETS = ['dawn', 'pickup'];
const chefName = (p) => L(chefOf(p)?.name);
const kitOrigin = (p) => origin(originsOf(p)[0]);
const todayKey = () => { const d = seoulNow(); return `${d.y}-${d.m}-${d.d}`; };

// Kits from the kitchens this diner follows, in data order.
export const kitsForMe = () => kitsForOrigins(S.follows.origins);

function photo(p, cls, size = 480) {
  const src = img(p, size);
  return src
    ? `<span class="${cls}"><img src="${src}" alt="" loading="lazy"></span>`
    : `<span class="${cls} thumb-none" aria-hidden="true">${esc(L(p.name).slice(0, 1))}</span>`;
}

// Card on the place page and in the Home pick (the booking card layout).
export function kitCard(p) {
  const name = chefName(p);
  return `<a class="bk-card" href="/kit/${p.id}" data-go="/kit/${p.id}">
    ${photo(p, 'ans-thumb')}
    <span class="ans-text">
      <span class="ans-name">${esc(L(p.kit.name))}</span>
      <span class="kit-sub">${esc(t('kitCardSub', { chef: name, ga: ga(name) }))}</span>
      <span class="kit-price">${esc(price(p.kit.price))}</span>
    </span>
    ${ui('icon-chevron-20', 20, 20, 'pc-chev')}
  </a>`;
}

// Tile in a sideways row (Home, and more kits under a kit).
export function kitTile(p) {
  return `<a class="kit-tile" href="/kit/${p.id}" data-go="/kit/${p.id}">
    ${photo(p, 'kit-tile-img')}
    <span class="kit-tile-name">${esc(L(p.kit.name))}</span>
    <span class="kit-tile-by">${esc(t('kitBy', { chef: chefName(p), origin: L(kitOrigin(p)?.name) }))}</span>
    <span class="kit-price">${esc(price(p.kit.price))}</span>
  </a>`;
}

// ---------------------------------------------------------------- the pick on Home, once per visit
export function kitPickDue() {
  return !S.kitPop.shown && kitsForMe().length > 0 && lsGet('tmc8.kitPopOff', null) !== todayKey();
}

export function openKitPick() {
  const kits = kitsForMe();
  if (!kits.length) return null;
  S.kitPop.shown = true;
  const os = [...new Set(kits.map((p) => kitOrigin(p)?.id))].map(origin).filter(Boolean);
  const one = os.length === 1 ? L(os[0].name) : null;
  const s = openSheet(`
    <h2 class="sheet-title">${esc(one ? t('kitPopTitle', { origin: one }) : t('kitHomeSec'))}</h2>
    <p class="sheet-sub">${esc(one ? t('kitPopWhy', { origin: one, eul: eul(one) }) : t('kitPopWhyMany'))}</p>
    <div class="kit-pick">${kits.map(kitCard).join('')}</div>
    <div class="sheet-foot">
      <button type="button" class="text-btn" data-off>${esc(t('notToday'))}</button>
      <button type="button" class="text-btn" data-close>${esc(t('close'))}</button>
    </div>`, { cls: 'sheet--kit' });
  s.el.addEventListener('click', (e) => {
    if (e.target.closest('[data-off]')) { lsSet('tmc8.kitPopOff', todayKey()); s.close('off'); }
  });
  return s;
}

// ---------------------------------------------------------------- kit page
export function kitPage(root, id) {
  const p = place(id);
  if (!p?.kit) { go('/', { replace: true }); return null; }
  setChrome({ light: true });
  const k = p.kit;
  const c = chefOf(p);
  const name = L(c.name);
  const more = kitsForOrigins(originsOf(p)).filter((x) => x.id !== p.id);
  if (S.kit.for !== p.id) S.kit = { for: p.id, qty: 1, get: 'dawn' };
  const sk = S.kit;
  const src = img(p, 960);

  root.innerHTML = `<div class="scr scr-place scr-kit">
    <div class="hero">
      ${src ? `<img class="hero-img" src="${src}" alt="">` : `<div class="hero-img thumb-none">${esc(L(p.name).slice(0, 1))}</div>`}
      <div class="hero-scrim"></div>
    </div>
    <button type="button" class="back40" id="back" aria-label="${esc(t('back'))}">${ui('back-40', 56)}</button>
    <div class="place-body">
      <div class="place-head">
        <h1 class="place-name">${esc(L(k.name))}</h1>
        <p class="place-kind">${esc(t('kitMeta', { place: L(p.name), n: k.serves, m: k.minutes }))}</p>
        <p class="kit-price kit-price--lg">${esc(price(k.price))}</p>
      </div>
      <section class="sec sec--chef">
        <h2 class="sec-title">${esc(t('chef'))}</h2>
        ${chefBlock(c)}
      </section>
      <section class="sec">
        <h2 class="sec-title">${esc(t('kitInside'))}</h2>
        <div class="menu">${k.items.map((it) => `<div class="menu-row"><span>${esc(L(it))}</span><span class="kit-from">${esc(t('from_' + it.from))}</span></div>`).join('')}</div>
        <p class="chef-src kit-src"><b>${esc(t('source'))}</b>  ${esc(t('kitListSrc', { chef: name, ga: ga(name) }))}</p>
      </section>
      <section class="sec">
        <h2 class="sec-title">${esc(t('kitGet'))}</h2>
        <div class="opts" id="get"></div>
      </section>
      <section class="sec">
        <h2 class="sec-title">${esc(t('kitQty'))}</h2>
        <div class="stepper kit-qty">
          <button type="button" data-qty="-1" aria-label="-">−</button>
          <b id="qty"></b>
          <button type="button" data-qty="1" aria-label="+">+</button>
        </div>
      </section>
      ${more.length ? `<section class="sec">
        <h2 class="sec-title">${esc(t('kitMore', { origin: L(kitOrigin(p)?.name) }))}</h2>
        <div class="kit-strip">${more.map(kitTile).join('')}</div>
      </section>` : ''}
    </div>
    <div class="bottom-bar"><button type="button" class="btn btn-1" id="order"></button></div>
  </div>`;

  const scr = $('.scr-kit', root);
  function paint() {
    $('#get', scr).innerHTML = GETS.map((g) => `<button type="button" class="opt${sk.get === g ? ' on' : ''}" aria-pressed="${sk.get === g}" data-get="${g}">${esc(t('get_' + g))}</button>`).join('');
    $('#qty', scr).textContent = t('qtyN', { n: sk.qty });
    $('#order', scr).textContent = t('kitOrder', { price: price(k.price * sk.qty) });
  }
  bindLinks(root);
  scr.addEventListener('click', (e) => {
    if (e.target.closest('#back')) { back(`/place/${p.id}`); return; }
    const g = e.target.closest('[data-get]');
    if (g) { sk.get = g.dataset.get; paint(); return; }
    const q = e.target.closest('[data-qty]');
    if (q) { sk.qty = Math.min(9, Math.max(1, sk.qty + Number(q.dataset.qty))); paint(); return; }
    if (e.target.closest('#order')) {
      S.order = { placeId: p.id, qty: sk.qty, get: sk.get };
      S.kit = { for: null, qty: 1, get: 'dawn' };
      S.kitPop.shown = true; // no second pick on Home right after an order
      go('/kit/done', { replace: true });
    }
  });
  paint();
  return null;
}

// ---------------------------------------------------------------- ordered (the booking done screen, 837:1246)
export function kitDone(root) {
  setChrome();
  const o = S.order;
  const p = o && place(o.placeId);
  if (!p?.kit) { go('/home', { replace: true }); return null; }
  root.innerHTML = `<div class="scr scr-done">
    <div class="done-mark">${ui('done-mark-88', 88)}</div>
    <h1 class="done-title">${esc(t('kitOrdered'))}</h1>
    <div class="summary">
      <div class="sum-row"><span>${esc(t('f_item'))}</span><b>${esc(L(p.kit.name))}</b></div>
      <div class="sum-row"><span>${esc(t('f_place'))}</span><b>${esc(L(p.name))}</b></div>
      <div class="sum-row"><span>${esc(t('f_qty'))}</span><b>${esc(t('qtyN', { n: o.qty }))}</b></div>
      <div class="sum-row"><span>${esc(t('f_get'))}</span><b>${esc(t('get_' + o.get))}</b></div>
      <div class="sum-row"><span>${esc(t('f_total'))}</span><b>${esc(price(p.kit.price * o.qty))}</b></div>
    </div>
    <div class="btn-pair btn-pair--bottom">
      <button type="button" class="btn btn-2 btn-2--w140" data-go="/place/${p.id}">${esc(t('seePlace'))}</button>
      <button type="button" class="btn btn-1" data-go="/home">${esc(t('goHome'))}</button>
    </div>
  </div>`;
  bindLinks(root);
  return null;
}
