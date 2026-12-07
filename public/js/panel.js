// Presenter view on wide screens: the persona next to the phone, with the screens of each scene.
// Persona copy comes from personas.js (Figma "Persona × UI | 11/24").

import { S, t, L, setLang, resetDemo, onChange, saveFollows, savePass, FREE_CHEFS } from './store.js';
import { esc, ui, $ } from './util.js';
import { go } from './router.js';
import { PERSONAS } from './personas.js';
import { jumpBook } from './screens/book.js';
import { resetOwnerCopy } from './screens/owner.js';

const STEP_PATH = {
  map: '/', 'map-pin': '/', origin: '/', 'origin-a': '/', 'origin-pin': '/',
  'place-video': '/place/eonyang-dak-kalguksu', 'place-song': '/place/bistro-song',
  'book-when': '/book', 'book-one': '/book/choose', 'book-three': '/book/choose', 'book-wait': '/book/wait', 'book-pick': '/book/wait', 'book-done': '/book/done',
  'owner-dm': '/owner', 'owner-dm-yes': '/owner', 'owner-profile': '/owner/profile', 'origin-map': '/',
  'home-news': '/home', news: '/news/song-autumn', 'pass-offer': '/', 'owner-news': '/owner/news', alert: '/alert',
};

let who = 'seonhyeok';
let active = null;

function explore(mode, { chefs = ['baek', 'sung'], origins = [], focus = null } = {}) {
  S.explore = { mode, chefs: new Set(chefs), origins: new Set(origins), collapsed: false, view: 'map', focus };
}

export function jump(step) {
  active = step;
  if (step.startsWith('book-')) { jumpBook(step); paintActive(); return; }
  switch (step) {
    case 'map': explore('video'); go('/'); break;
    case 'map-pin': explore('video', { focus: 'hwanggung-jjajang-dowon' }); go('/'); break;
    case 'place-video': go('/place/eonyang-dak-kalguksu'); break;
    case 'origin': explore('origin'); go('/'); break;
    case 'origin-a': explore('origin', { origins: ['a'] }); go('/'); break;
    case 'origin-pin': explore('origin', { origins: ['a'], focus: 'bistro-song' }); go('/'); break;
    case 'place-song': go('/place/bistro-song'); break;
    case 'owner-dm': S.owner.dm = null; go('/owner'); break;
    case 'owner-dm-yes': S.owner.dm = 'nudge'; go('/owner'); break;
    case 'owner-profile': resetOwnerCopy(); go('/owner/profile'); break;
    case 'origin-map': explore('origin', { origins: ['a'] }); go('/'); break;
    // the pass (Figma v9 패스 frames)
    case 'home-news': S.sent = null; go('/home'); break;
    case 'news': S.sent = null; go('/news/song-autumn'); break;
    case 'pass-offer': {
      // 패스 A: five chefs followed (이연복 added), no pass yet, then 셰프 추가 on the map
      S.follows.chefs = ['baek', 'sung', 'jung', 'ahn', 'lee'].slice(0, FREE_CHEFS);
      saveFollows();
      S.pass = false;
      savePass();
      explore('video');
      go('/');
      document.querySelector('#app [data-add="chef"]')?.click();
      break;
    }
    case 'owner-news': S.sent = null; go('/owner/news'); break;
    case 'alert': go('/alert'); break;
    default: break;
  }
  paintActive();
}

function inline(item) {
  const tags = (item.tags || []).map((x) => `<span class="p-tag">${esc(x)}</span>`).join('');
  const board = item.board ? `<span class="p-tag p-tag--board">${esc(L(item.board))}</span>` : '';
  return `${esc(L(item))}${tags}${board}`;
}

function personaHtml(p) {
  const scale = p.scale;
  const scaleHtml = `<section class="p-sec">
      <h3 class="p-h3">${esc(L(scale.title))}${scale.hint ? ` <span>${esc(L(scale.hint))}</span>` : ''}</h3>
      <ol class="p-scale">${scale.items.map((it, i) => `<li class="${i === scale.at ? 'on' : ''}">${scale.numbered ? `<b>${i + 1}</b>` : ''}${i === scale.at ? `<em>${esc(L(p.name))}</em>` : ''}<span>${esc(L(it))}</span></li>`).join('')}</ol>
    </section>`;
  let painNo = 0;
  const groups = p.groups.map((g) => `<div class="p-group">
      <p class="p-crit">${esc(L(g.label))}</p>
      <div class="p-cols">
        <div><h4 class="p-h4">${esc(t('pBehavior'))}</h4><ul class="p-list">${g.behavior.map((b) => `<li>${inline(b)}</li>`).join('')}</ul></div>
        <div><h4 class="p-h4">${esc(t('pGoals'))}</h4><dl class="p-goals">${g.goals.map((x) => `<dt>${esc(x.k)}</dt><dd>${esc(L(x))}</dd>`).join('')}</dl></div>
        <div><h4 class="p-h4">${esc(t('pPains'))}</h4><ol class="p-pains">${g.pains.map((x) => `<li><b>${++painNo}</b><span>${inline(x)}</span></li>`).join('')}</ol></div>
      </div>
    </div>`).join('');

  const scenes = p.scenes.map((s) => `<article class="scene">
      <h4 class="scene-title">${esc(L(s.title))}</h4>
      ${s.pains ? `<p class="scene-pains">${esc(L(s.pains))}</p>` : ''}
      <p class="scene-text">${esc(L(s.text))}${s.board ? ` <span class="p-tag p-tag--board">${esc(L(s.board))}</span>` : ''}</p>
      <div class="scene-steps" aria-label="${esc(t('pScreens'))}">${s.steps.map((st, i) => `<button type="button" class="step" data-step="${st.id}"><b>${i + 1}</b>${esc(L(st.label))}</button>`).join('')}</div>
    </article>`).join('');

  return `<div class="p-head">
      <img class="p-photo" src="${p.photo}" alt="" width="132" height="165">
      <div class="p-id">
        <span class="p-badge">${esc(L(p.badge))}</span>
        <h2 class="p-name">${esc(L(p.name))}<span class="p-age">${p.age}</span></h2>
      </div>
    </div>
    <p class="p-bio">${esc(L(p.bio))}</p>
    <section class="p-sec p-sec--uses">
      <h3 class="p-h3 p-h3--uses">${esc(t('pWith'))} <span>${esc(L(p.useTitle))}</span></h3>
      <div class="scenes">${scenes}</div>
    </section>
    ${scaleHtml}
    <section class="p-sec">${groups}</section>`;
}

function paint() {
  const el = document.getElementById('panel');
  if (!el) return;
  const p = PERSONAS[who];
  el.innerHTML = `<div class="panel-in">
    <div class="panel-top">
      <span class="panel-brand">${ui('tmc-icon-28', 28)}<b>TrustMyChef</b></span>
      <div class="panel-tools">
        <button type="button" class="opt opt--sm" id="p-reset">${esc(t('pReset'))}</button>
        <button type="button" class="opt opt--sm${S.lang === 'ko' ? ' on' : ''}" aria-pressed="${S.lang === 'ko'}" lang="ko" data-lang="ko">한국어</button>
        <button type="button" class="opt opt--sm${S.lang === 'en' ? ' on' : ''}" aria-pressed="${S.lang === 'en'}" lang="en" data-lang="en">English</button>
      </div>
    </div>
    <div class="seg seg--panel">
      <button type="button" class="seg-item${who === 'seonhyeok' ? ' on' : ''}" aria-pressed="${who === 'seonhyeok'}" data-who="seonhyeok">${esc(t('pGuest'))} ${esc(L(PERSONAS.seonhyeok.name))}</button>
      <button type="button" class="seg-item${who === 'song' ? ' on' : ''}" aria-pressed="${who === 'song'}" data-who="song">${esc(t('pOwner'))} ${esc(L(PERSONAS.song.name))}</button>
    </div>
    <article class="persona">${personaHtml(p)}</article>
    <footer class="panel-foot">
      <div class="qr" id="qr" aria-hidden="true"></div>
      <div class="panel-foot-t"><b>${esc(t('pPhone'))}</b><span>${esc(location.host)}</span></div>
    </footer>
  </div>`;
  loadQr().then((QR) => {
    const qr = $('#qr', el);
    // eslint-disable-next-line no-new
    if (QR && qr && !qr.firstChild) new QR(qr, { text: location.origin + '/', width: 88, height: 88, colorDark: '#1D2B42', colorLight: '#FFFFFF', correctLevel: QR.CorrectLevel.M });
  }).catch(() => { /* no QR code offline; the address is printed next to it */ });
  paintActive();
}

// The QR code library is loaded only here, next to the phone on wide screens, so phones never download it.
const QR_SRC = 'https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js';
const QR_SRI = 'sha512-CNgIRecGo7nphbeZ04Sc13ka07paqdeTu0WR1IM4kNcpmBAUSHSQX0FslNhTDadL4O5SAGapGt4FodqL8My0mA==';
let qrLib = null;
function loadQr() {
  if (window.QRCode) return Promise.resolve(window.QRCode);
  qrLib ??= new Promise((res, rej) => {
    const s = Object.assign(document.createElement('script'), { src: QR_SRC, integrity: QR_SRI, crossOrigin: 'anonymous', referrerPolicy: 'no-referrer' });
    s.onload = () => res(window.QRCode);
    s.onerror = () => { qrLib = null; rej(new Error('qrcode')); };
    document.head.append(s);
  });
  return qrLib;
}

function paintActive() {
  const el = document.getElementById('panel');
  if (!el) return;
  el.querySelectorAll('.step').forEach((b) => b.classList.toggle('on', b.dataset.step === active));
}

export function initPanel() {
  const el = document.getElementById('panel');
  if (!el) return;
  el.addEventListener('click', (e) => {
    const s = e.target.closest('[data-step]');
    if (s) { jump(s.dataset.step); return; }
    const w = e.target.closest('[data-who]');
    if (w) { who = w.dataset.who; active = null; paint(); return; }
    const l = e.target.closest('[data-lang]');
    if (l) { setLang(l.dataset.lang); return; }
    if (e.target.closest('#p-reset')) { active = null; resetDemo(); go('/'); paintActive(); }
  });
  window.addEventListener('tmc:route', (e) => {
    if (active && STEP_PATH[active] !== e.detail) { active = null; paintActive(); }
  });
  onChange((what) => { if (what === 'lang') paint(); });
  paint();
}
