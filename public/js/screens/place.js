// 장소 상세 (Figma 837:464 영상 추천 가게, 837:843 비스트로 송)

import { S, t, L, place, chef, chefOf, img } from '../store.js';
import { esc, ui, toast, $ } from '../util.js';
import { bindLinks, chefBlock, price, setChrome } from '../ui.js';
import { go, back } from '../router.js';
import { kitCard } from './kit.js';

export function placePage(root, id) {
  const p = place(id);
  if (!p) { go('/', { replace: true }); return null; }
  setChrome({ light: true });
  const c = chefOf(p);
  const src = img(p, 960);
  const firstT = p.videos?.[0]?.t;

  const recs = p.videos ? `<section class="sec">
      <h2 class="sec-title">${esc(t('whoRecommended'))}</h2>
      <div class="rec-list">${p.videos.map((v) => {
        const ch = chef(v.chef);
        return `<div class="rec">
          <span class="avatar44">${esc(L(ch.initial))}</span>
          <span class="rec-text"><span class="rec-name">${esc(L(ch.name))}</span><span class="rec-sub">${esc(t('videoFrom', { t: v.t }))}</span></span>
          <button type="button" class="rec-watch" data-watch="${esc(v.t)}">${esc(t('watch'))}${ui('icon-chevron-16', 16)}</button>
        </div>`;
      }).join('')}</div>
    </section>` : '';

  const chefSec = c ? `<section class="sec sec--chef">
      <h2 class="sec-title">${esc(t('chef'))}</h2>
      ${chefBlock(c)}
    </section>` : '';

  const menu = `<section class="sec sec--menu">
      <h2 class="sec-title">${esc(t(p.videos ? 'videoDishes' : 'menu'))}</h2>
      <div class="menu">${p.menu.map((m) => `<div class="menu-row"><span>${esc(L(m.name))}</span><b>${esc(price(m.price))}</b></div>`).join('')}</div>
    </section>`;

  // not on the board: the chef's meal kit, under the menu (screens/kit.js)
  const kit = p.kit ? `<section class="sec" id="kit-sec">
      <h2 class="sec-title">${esc(t('kitSec'))}</h2>
      ${kitCard(p)}
    </section>` : '';

  root.innerHTML = `<div class="scr scr-place">
    <div class="hero">
      ${src ? `<img class="hero-img" src="${src}" alt="">` : `<div class="hero-img thumb-none">${esc(L(p.name).slice(0, 1))}</div>`}
      <div class="hero-scrim"></div>
      ${p.videos ? `<button type="button" class="play" data-watch="${esc(firstT)}" aria-label="${esc(t('watch'))}">${ui('play-bg-56', 56)}${ui('icon-play', 18, 18, 'play-i')}</button>
      <span class="time-chip">${esc(t('fromTime', { t: firstT }))}</span>` : ''}
    </div>
    <button type="button" class="back40" id="back" aria-label="${esc(t('back'))}">${ui('back-40', 56)}</button>
    <div class="place-body">
      <div class="place-head">
        <h1 class="place-name">${esc(L(p.name))}</h1>
        <p class="place-kind">${esc(t('kindWalk', { kind: L(p.kind), n: p.walk }))}</p>
      </div>
      ${recs}${chefSec}${menu}${kit}
    </div>
    <div class="bottom-bar"><button type="button" class="btn btn-1" id="book">${esc(t('bookCta'))}</button></div>
  </div>`;
  bindLinks(root);
  const scr = $('.scr-place', root);
  scr.addEventListener('click', (e) => {
    const w = e.target.closest('[data-watch]');
    if (w) { toast(t('playToast', { t: w.dataset.watch })); return; }
    if (e.target.closest('#back')) { back('/'); return; }
    if (e.target.closest('#book')) {
      S.book.from = p.id;
      S.book.picks = [p.id];
      go('/book');
    }
  });
  return null;
}
