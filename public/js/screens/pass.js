// The pass (Figma v9, "패스" frames): five chefs are free, then ₩3,000 a month for more chefs and updates straight
// from the chef. 1435:2 A 팔로우 한도 (the offer, as a sheet), 1461:14 B 셰프 소식 (one update, full screen),
// 1436:66 C 소식 보내기 (the owner writes one), 1464:2 D 홈 셰프 소식 (Home, in tabs.js), 1464:186 알림 (lock screen).
// Nothing is charged and nothing is sent: the pass is a flag in this browser, the update stays on this device.

import { S, t, L, place, cook, updates, savePass, seoulDate, FREE_CHEFS } from '../store.js';
import { esc, ui, $, ga, toast } from '../util.js';
import { bindLinks, openSheet, setChrome } from '../ui.js';
import { go, back } from '../router.js';
import { bookFrom } from './place.js';

const LOCK = '<svg class="pass-lock" viewBox="0 0 72 72" width="72" height="72" aria-hidden="true"><circle cx="36" cy="36" r="36" fill="currentColor" fill-opacity=".1"/><path d="M29.5 32.25V28.25C29.5 24.65 32.4 21.75 36 21.75C39.6 21.75 42.5 24.65 42.5 28.25V32.25M25 32.25H47V50.25H25V32.25Z" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const PERSON = '<svg viewBox="0 0 18 18" width="18" height="18" aria-hidden="true"><path d="M9 9.75a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z" fill="currentColor"/><path d="M3.375 15c.6-2.7 2.925-4.125 5.625-4.125S14.025 12.3 14.625 15" fill="currentColor"/></svg>';
const BELL = '<svg viewBox="0 0 15.8 18.6" width="15.8" height="18.6" aria-hidden="true"><path d="M5.9 15.9C6.3 17.1 7 17.7 7.9 17.7S9.5 17.1 9.9 15.9M7.9.9C4.6.9 2.4 3.5 2.4 6.7v3.7L.9 13.4h14l-1.5-3V6.7C13.4 3.5 11.2.9 7.9.9Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
export const BOLT = (n) => `<svg class="ico-bolt" viewBox="0 0 12 12" width="${n}" height="${n}" aria-hidden="true"><path d="M6.67 1 2.33 6.67h3.34L5 11l4.67-6H6.33L6.67 1Z" fill="currentColor"/></svg>`;
const CLOSE = '<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>';
const FLASH = '<svg viewBox="0 0 12 26" width="12" height="26" aria-hidden="true"><path d="M1 1h10v4.5L8.2 9.6V24a1 1 0 0 1-1 1H4.8a1 1 0 0 1-1-1V9.6L1 5.5V1Z" fill="currentColor"/><circle cx="6" cy="14" r="1.3" fill="#00000055"/></svg>';
const CAMERA = '<svg viewBox="0 0 28 22" width="28" height="22" aria-hidden="true"><path d="M9.5 1.5h9l2 3H25a2 2 0 0 1 2 2V19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V6.5a2 2 0 0 1 2-2h4.5l2-3Z" fill="currentColor"/><circle cx="14" cy="12.3" r="5" fill="#00000040"/><circle cx="14" cy="12.3" r="3.6" fill="currentColor"/></svg>';

// ---------------------------------------------------------------- A: the offer, when the free chefs are used up
export function openPassSheet(then) {
  const n = S.follows.chefs.length;
  const s = openSheet(`
    <div class="pass-hero">${LOCK}</div>
    <p class="pass-count">${esc(t('passCount', { n: Math.min(n, FREE_CHEFS), max: FREE_CHEFS }))}</p>
    <h2 class="sheet-title pass-title">${esc(t('passTitle', { max: FREE_CHEFS }))}</h2>
    <p class="pass-sub">${esc(t('passSub'))}</p>
    <div class="pass-bens">
      <div class="pass-ben"><span class="pass-ben-ic">${PERSON}</span><span class="pass-ben-t"><b>${esc(t('passB1'))}</b><span>${esc(t('passB1s'))}</span></span></div>
      <div class="pass-ben"><span class="pass-ben-ic">${BELL}</span><span class="pass-ben-t"><b>${esc(t('passB2'))}</b><span>${esc(t('passB2s'))}</span></span></div>
    </div>
    <button type="button" class="btn btn-1 pass-start" data-pass-start>${esc(t('passStart'))}</button>
    <button type="button" class="pass-later" data-close>${esc(t('passLater'))}</button>`, { cls: 'sheet--pass' });
  s.el.querySelector('[data-pass-start]').addEventListener('click', () => {
    S.pass = true;
    savePass();
    s.close('pass');
    toast(t('passToast'));
    then?.();
  });
  return s;
}

// ---------------------------------------------------------------- the update's photo, cropped as each frame crops it
// (full screen, compose and the 64 px thumb; the crops are in tmc.css as .crop--full, --compose and --thumb)
export const newsPhoto = (n, crop) => `<img class="crop crop--${crop}" src="${n.img}" alt="">`;
let fromLock = false; // B opened from the lock screen: its back button goes to Home, not to the lock screen
const agoText = (n) => (n.hoursAgo ? t('hoursAgo', { n: n.hoursAgo }) : t('justNow'));
export const newsMeta = (n) => `${L(place(n.place).name)}, ${agoText(n)}`;

// D: the row on Home under 셰프 소식
export function newsRow(n) {
  const c = cook(n.cook);
  return `<a class="news-row" href="/news/${n.id}" data-go="/news/${n.id}">
    <span class="news-thumb">${newsPhoto(n, 'thumb')}</span>
    <span class="news-row-t">
      <span class="news-row-top"><span class="news-row-name">${esc(L(c.name))}</span><span class="badge-first">${BOLT(10)}${esc(t('followersFirst'))}</span></span>
      <span class="news-row-msg">${esc(L(n.text).split('\n')[0])}</span>
      <span class="news-row-meta">${esc(newsMeta(n))}</span>
    </span>
  </a>`;
}

// ---------------------------------------------------------------- B: one update, full screen
export function newsPage(root, id) {
  const n = updates().find((x) => x.id === id) || (S.data.news || []).find((x) => x.id === id);
  if (!n) { go('/home', { replace: true }); return null; }
  setChrome({ light: true, indicator: 'light' });
  const c = cook(n.cook);
  const viaLock = fromLock;
  fromLock = false;
  root.innerHTML = `<div class="scr scr-news">
    <div class="news-photo">${newsPhoto(n, 'full')}</div>
    <div class="news-scrim news-scrim--top"></div><div class="news-scrim news-scrim--bottom"></div>
    <button type="button" class="back40" id="back" aria-label="${esc(t('back'))}">${ui('back-40', 56)}</button>
    <div class="news-body">
      <div class="news-author">
        <span class="news-ava" aria-hidden="true">${esc(L(c.initial))}</span>
        <div class="news-who"><h1 class="news-name">${esc(L(c.name))}</h1><span class="news-meta">${esc(newsMeta(n))}</span></div>
        <span class="badge-first badge-first--solid">${BOLT(12)}${esc(t('followersFirst'))}</span>
      </div>
      <div class="news-panel"><p class="news-msg">${esc(L(n.text))}</p></div>
    </div>
    <div class="bottom-bar bottom-bar--clear"><button type="button" class="btn btn-1" id="request">${esc(t('requestTable'))}</button></div>
  </div>`;
  root.addEventListener('click', (e) => {
    if (e.target.closest('#back')) { if (viaLock) go('/home', { replace: true }); else back('/home'); return; }
    // 예약 요청: the booking steps, with this place already picked
    if (e.target.closest('#request')) bookFrom(place(n.place));
  });
  return null;
}

// ---------------------------------------------------------------- C: 송 사장 writes an update for his followers
export function composePage(root) {
  setChrome();
  const n = (S.data.news || []).find((x) => x.cook === 'song');
  const c = cook('song');
  const p = place(c.place);
  const text = S.sent?.text ?? L(n.text);
  root.innerHTML = `<div class="scr scr-compose">
    <header class="compose-head">
      <button type="button" class="compose-x" id="close" aria-label="${esc(t('close'))}">${CLOSE}</button>
      <h1 class="compose-title">${esc(t('sendUpdate'))}</h1>
    </header>
    <div class="page page--compose">
      <div class="compose-who">
        <span class="compose-ava" aria-hidden="true">${esc(L(c.initial))}</span>
        <span class="compose-who-t"><b>${esc(L(p.name))}</b><span>${esc(t('toFollowersFirst', { n: c.followers }))}</span></span>
      </div>
      <div class="compose-photo">${newsPhoto(n, 'compose')}<button type="button" class="compose-change" id="photo">${esc(t('changePhoto'))}</button></div>
      <textarea class="compose-input" id="msg" rows="4" aria-label="${esc(t('sendUpdate'))}">${esc(text)}</textarea>
    </div>
    <div class="bottom-bar"><button type="button" class="btn btn-1" id="send">${esc(t('sendToFollowers', { n: c.followers }))}</button></div>
  </div>`;
  const msg = $('#msg', root);
  const sync = () => { $('#send', root).disabled = !msg.value.trim(); };
  msg.addEventListener('input', sync);
  root.addEventListener('click', (e) => {
    if (e.target.closest('#close')) { back('/me'); return; }
    if (e.target.closest('#photo')) { toast(t('photoToast')); return; }
    if (e.target.closest('#send') && msg.value.trim()) {
      S.sent = { text: msg.value.trim(), at: Date.now() };
      go('/alert');
    }
  });
  sync();
  return null;
}

// ---------------------------------------------------------------- 알림: a follower's lock screen gets the push
export function lockPage(root) {
  setChrome({ light: true, indicator: 'lock' });
  const n = updates()[0] || (S.data.news || [])[0];
  const c = cook(n.cook);
  const name = L(c.name);
  const d = seoulDate();
  root.innerHTML = `<div class="scr scr-lock">
    <h1 class="sr-only">${esc(t('lockTitle'))}</h1>
    <p class="lock-date">${esc(t('lockDate', d))}</p>
    <p class="lock-clock" aria-hidden="true">9:41</p>
    <a class="lock-note" href="/news/${n.id}" data-go="/news/${n.id}">
      ${ui('tmc-icon-28', 38, 38, 'lock-app')}
      <span class="lock-note-t"><b>${esc(L(place(n.place).name))}</b><span>${esc(S.lang === 'ko' ? t('sentUpdate', { name, ga: ga(name) }) : t('sentUpdate', { name }))}</span></span>
      <span class="lock-now">${esc(t('justNow'))}</span>
    </a>
    <span class="lock-btn lock-btn--l" aria-hidden="true">${FLASH}</span>
    <span class="lock-btn lock-btn--r" aria-hidden="true">${CAMERA}</span>
  </div>`;
  root.querySelector('.lock-note').addEventListener('click', () => { fromLock = true; });
  bindLinks(root);
  return null;
}
