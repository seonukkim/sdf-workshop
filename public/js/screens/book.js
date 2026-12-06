// 예약하기 (Figma "Final UI revision", v9 최종: 1258:952 조건, 1258:993 고르기, 1258:1085 3곳, 1258:1187 답 오는 중,
// 1258:1249 하나 고르기, 1258:1310 확정, 1347:1621 모두 안 됨). Each step is its own screen, started from the map's
// 예약하기 button. Replies are simulated in the browser. No restaurant is contacted.

import { S, t, L, place, img, saveBooking, emit, onChange, visiblePlaces, brandsOf } from '../store.js';
import { esc, ui, toast, $, ro, seoulNow, keepFocus } from '../util.js';
import { mountMap } from '../map.js';
import { bindLinks, videoSub, walkText, placeRow, openSheet, confirmSheet, insetTop, setChrome } from '../ui.js';
import { go, back } from '../router.js';
import { face } from '../glyphs.js';

export const MAX = 3;
const WHEN_FIXED = ['now', '30', '60'];
const WHEN_TIMES = ['18', '19', '20', '21'];
const HOUR = { 18: 18, 19: 19, 20: 20, 21: 21 };

export const whenLabel = (w) => t('w_' + w);
const whenShort = (w) => t('ws_' + w);
const partyText = (n) => (S.lang === 'ko' ? `${n}명` : `${n} ${n === 1 ? 'person' : 'people'}`);

// Places that can be asked: what the map shows now (plus the place the guest came from); with nothing picked
// on the map, every place from a video.
export function candidates() {
  let list = visiblePlaces();
  if (!list.length) list = S.data.places.filter((p) => p.videos);
  if (S.book.from && !list.some((p) => p.id === S.book.from)) list = [place(S.book.from), ...list];
  // data order, which is the order of the Figma list (1258:993)
  const order = (p) => S.data.places.indexOf(p);
  return list.filter(Boolean).sort((a, b) => (a.id === S.book.from ? -1 : b.id === S.book.from ? 1 : order(a) - order(b)));
}

// The map sits where the map screen has it in step 1, and 90 px higher behind the later steps (Figma 1258:993).
const mapAt = (w) => [Math.round((w * 295) / 393), 350 - 46 + insetTop()];
const bookAt = (w) => [Math.round((w * 295) / 393), 260 - 46 + insetTop()];
const pinOf = (p, state) => ({ id: p.id, at: p.pinAt || p.at, label: L(p.pin), marks: brandsOf(p), state });

const opt = (label, on, attrs) => `<button type="button" class="opt${on ? ' on' : ''}" aria-pressed="${on}" ${attrs}>${esc(label)}</button>`;

// ================================================================ 1 조건: the map under a scrim, the conditions in a sheet
export function bookWhen(root) {
  setChrome();
  const b = S.book;
  root.innerHTML = `<div class="scr scr-book1">
    <div class="map" id="map"></div>
    <div class="scrim scrim--fixed" id="scrim"></div>
    <section class="sheet sheet--static" aria-labelledby="bk-title">
      <div class="grabber"></div>
      <h1 class="sheet-title" id="bk-title">${esc(t('bookTitle'))}</h1>
      <p class="sheet-sub">${esc(t('bookSub'))}</p>
      <p class="field-label" id="f-party">${esc(t('party'))}</p>
      <div class="stepper" role="group" aria-labelledby="f-party">
        <button type="button" data-step="-1" aria-label="${esc(t('partyLess'))}">−</button>
        <b class="party-n" aria-live="polite"></b>
        <button type="button" data-step="1" aria-label="${esc(t('partyMore'))}">+</button>
      </div>
      <p class="field-label" id="f-when">${esc(t('when'))}</p>
      <div class="opts when-opts" role="group" aria-labelledby="f-when"></div>
      <p class="field-label" id="f-range">${esc(t('range'))}</p>
      <div class="opts range-opts" role="group" aria-labelledby="f-range"></div>
      <button type="button" class="btn btn-1 sheet-cta" id="go">${esc(t('seeNearby'))}</button>
    </section>
  </div>`;
  const map = mountMap($('#map', root), { origin: S.data.origin.at, zoom: S.data.origin.zoom, at: mapAt, pins: [], interactive: false });

  const paint = () => keepFocus(root, paintNow);
  function paintNow() {
    $('.party-n', root).textContent = t('partyN', { n: b.party });
    $('[data-step="-1"]', root).setAttribute('aria-disabled', String(b.party <= 1));
    $('[data-step="1"]', root).setAttribute('aria-disabled', String(b.party >= 10));
    const timePicked = WHEN_TIMES.includes(b.when);
    $('.when-opts', root).innerHTML = WHEN_FIXED.map((w) => opt(whenLabel(w), b.when === w, `data-when="${w}"`)).join('')
      + opt(timePicked ? whenLabel(b.when) : t('w_pick'), timePicked, 'data-pick-time');
    $('.range-opts', root).innerHTML = ['walk', 'drive'].map((r) => opt(t('r_' + r), b.range === r, `data-range="${r}"`)).join('');
  }
  root.addEventListener('click', (e) => {
    const st = e.target.closest('[data-step]');
    if (st) { b.party = Math.min(10, Math.max(1, b.party + Number(st.dataset.step))); paint(); return; }
    const w = e.target.closest('[data-when]');
    if (w) { b.when = w.dataset.when; paint(); return; }
    if (e.target.closest('[data-pick-time]')) { pickTime(paint); return; }
    const r = e.target.closest('[data-range]');
    if (r) { b.range = r.dataset.range; paint(); return; }
    if (e.target.closest('#go')) { go('/book/choose'); return; }
    if (e.target.closest('#scrim')) back('/');
  });
  // Escape leaves the conditions like a tap on the map does (a time sheet open on top closes first)
  const onKey = (e) => { if (e.key === 'Escape' && !root.querySelector('.sheet-layer')) back('/'); };
  document.addEventListener('keydown', onKey);
  paint();
  return () => { document.removeEventListener('keydown', onKey); map.destroy(); };
}

function pickTime(after) {
  const s = openSheet(`<h2 class="sheet-title">${esc(t('pickTime'))}</h2>
    <div class="opts opts--wrap">${WHEN_TIMES.map((w) => opt(whenLabel(w), S.book.when === w, `data-t="${w}"`)).join('')}</div>`, { cls: 'sheet--small' });
  s.el.addEventListener('click', (e) => {
    const b = e.target.closest('[data-t]');
    if (!b) return;
    S.book.when = b.dataset.t;
    s.close('ok');
    after();
  });
}

// header of steps 2 and 3: close, title and the conditions as chips (a chip goes back to change them)
function headChips() {
  const b = S.book;
  return `<header class="mode-head">
    <button type="button" class="head-x" id="close" aria-label="${esc(t('close'))}">${ui('icon-close-24', 24)}</button>
    <h1 class="head-title">${esc(t('bookTitle'))}</h1>
    <div class="cond">
      <button type="button" class="cond-chip" data-edit="party">${esc(partyText(b.party))}${ui('icon-down-14', 14)}</button>
      <button type="button" class="cond-chip" data-edit="when">${esc(whenLabel(b.when))}${ui('icon-down-14', 14)}</button>
      <button type="button" class="cond-chip" data-edit="range">${esc(t('r_' + b.range))}${ui('icon-down-14', 14)}</button>
    </div>
  </header>`;
}

// ================================================================ 2, 3 고르기: nearby places with check circles
export function bookChoose(root) {
  setChrome();
  const b = S.book;
  stopRun();
  root.innerHTML = `<div class="scr scr-book2">
    <div class="map" id="map"></div>
    ${headChips()}
    <section class="sheet sheet--list-fixed" aria-labelledby="near-title">
      <div class="grabber"></div>
      <div class="list-head"><h2 class="sec-title" id="near-title">${esc(t('nearby'))}</h2><span class="list-count" id="count" aria-live="polite"></span></div>
      <div class="cand-list" id="cands"></div>
      <div class="cta-fade"><button type="button" class="btn btn-1" id="ask"></button></div>
    </section>
  </div>`;
  const cands = candidates();
  b.picks = b.picks.filter((id) => cands.some((p) => p.id === id));
  const map = mountMap($('#map', root), { origin: S.data.origin.at, zoom: S.data.origin.zoom, at: bookAt, pins: [], onPin: (id) => toggle(id) });

  function toggle(id) {
    const i = b.picks.indexOf(id);
    if (i >= 0) b.picks.splice(i, 1);
    else if (b.picks.length >= MAX) { toast(t('maxThree')); return; }
    else b.picks.push(id);
    paint();
  }
  const paint = () => keepFocus(root, paintNow);
  function paintNow() {
    const n = b.picks.length;
    $('#count', root).textContent = n ? t('nSelected', { n }) : '';
    $('#cands', root).innerHTML = cands.length
      ? cands.map((p) => placeRow(p, { right: walkText(p, b.range), radio: b.picks.includes(p.id), href: false })).join('')
      : `<p class="empty">${esc(t('noneInRange'))}</p>`;
    const ask = $('#ask', root);
    ask.disabled = n === 0;
    ask.textContent = n === 0 ? t('pickPlaces') : (S.lang === 'en' && n > 1 ? t('askNs', { n }) : t('askN', { n }));
    map.setPins(cands.map((p) => pinOf(p, b.picks.includes(p.id) ? 'fill' : 'base')));
  }
  root.addEventListener('click', (e) => {
    const r = e.target.closest('[data-row]');
    if (r) { toggle(r.dataset.row); return; }
    if (e.target.closest('[data-edit]')) { go('/book'); return; }
    if (e.target.closest('#close')) { b.picks = []; b.from = null; go('/', { replace: true }); return; }
    if (e.target.closest('#ask') && b.picks.length) { startRun(); go('/book/wait'); }
  });
  paint();
  return () => map.destroy();
}

// ================================================================ simulation
let timers = [];
function stopRun() { timers.forEach(clearTimeout); timers = []; }

// tried: every place asked since the guest started, so "근처 다른 가게" never offers one twice
export function startRun({ answered = [], tried = [] } = {}) {
  stopRun();
  const picks = S.book.picks.map(place).filter(Boolean);
  S.book.run = {
    rows: picks.map((p, i) => ({ id: p.id, channel: p.channel || 'dm', answer: p.reply?.answer || 'yes', after: p.reply?.after ?? 3 + i * 2, state: 'asking' })),
    chosen: null,
    tried: [...new Set([...tried, ...picks.map((p) => p.id)])],
    alt: null,
  };
  let seq = 0;
  const pre = S.book.run.rows.filter((r) => answered.includes(r.id)).sort((a, b) => a.after - b.after);
  for (const row of pre) { row.state = row.answer; row.order = seq++; }
  for (const row of S.book.run.rows) {
    if (row.state !== 'asking') continue;
    timers.push(setTimeout(() => {
      row.state = row.answer;
      row.order = seq++;
      emit('run');
    }, row.after * 1000));
  }
}

// answered places first, in the order they answered (Figma 1258:1187, 1258:1249)
const ordered = (run) => run.rows.map((r, i) => ({ r, i }))
  .sort((a, b) => (a.r.order ?? 99 + a.i) - (b.r.order ?? 99 + b.i)).map((x) => x.r);

const runDone = (run) => run.rows.every((r) => r.state !== 'asking');

// When nobody has a table (1347:1621): the nearest places not asked yet, two of them picked to ask again.
function alternatives(run) {
  return candidates().filter((p) => !run.tried.includes(p.id)).sort((a, b) => a.walk - b.walk).slice(0, 3);
}

const thumb56 = (p) => {
  const src = img(p);
  return src ? `<span class="ans-thumb"><img src="${src}" alt=""></span>` : `<span class="ans-thumb thumb-none">${face(p.icon, esc(L(p.name).slice(0, 1)))}</span>`;
};

// ================================================================ 4, 5 답 오는 중 / 하나 고르기, 7 모두 안 됨
export function bookWait(root) {
  setChrome();
  const run = S.book.run;
  if (!run) { go('/', { replace: true }); return null; }
  root.innerHTML = `<div class="scr scr-book4">
    <div class="map" id="map"></div>
    <header class="mode-head mode-head--status">
      <h1 class="status-title" id="st-title" aria-live="polite"></h1>
      <p class="status-sub" id="st-sub"></p>
      <button type="button" class="status-cancel" id="cancel">${esc(t('cancelRequest'))}</button>
    </header>
    <section class="sheet sheet--answers" id="sheet">
      <div class="grabber"></div>
      <p class="answers-hint" id="hint">${esc(t('pickFirst'))}</p>
      <div class="answers" id="answers"></div>
      <div class="bottom-cta"><button type="button" class="btn btn-1" id="confirm"></button></div>
    </section>
  </div>`;
  const map = mountMap($('#map', root), { origin: S.data.origin.at, zoom: S.data.origin.zoom, at: bookAt, pins: [], onPin: (id) => (noneLeft() ? toggleAlt(id) : choose(id)) });
  const summary = t('summary', { party: partyText(S.book.party), when: whenShort(S.book.when) });
  const noneLeft = () => runDone(run) && !run.rows.some((r) => r.state === 'yes');

  function choose(id) {
    const row = run.rows.find((r) => r.id === id);
    if (!row || row.state !== 'yes') return;
    run.chosen = run.chosen === id ? null : id;
    paint();
  }
  function toggleAlt(id) {
    if (!run.alt) return;
    const i = run.alt.indexOf(id);
    if (i >= 0) run.alt.splice(i, 1);
    else if (alternatives(run).some((p) => p.id === id)) {
      if (run.alt.length >= MAX) { toast(t('maxThree')); return; }
      run.alt.push(id);
    }
    paint();
  }
  function rowHtml(r) {
    const p = place(r.id);
    const on = run.chosen === r.id;
    let status;
    if (r.state === 'yes') status = `<span class="ans-yes">${esc(t('tableFree'))}</span>`;
    else if (r.state === 'no') status = `<span class="ans-no">${esc(t('noTable'))}</span>`;
    else status = `<span class="ans-wait">${ui('icon-loading-14', 14, 14, 'spin')}${esc(t(r.channel === 'call' ? 'askingCall' : 'askingDm'))}</span>`;
    const radio = r.state === 'yes'
      ? `<span class="ans-radio">${ui(on ? 'radio-on-24' : 'radio-off-24', 24)}${on ? ui('check-white-14b', 14, 14, 'ans-check') : ''}</span>` : '';
    return `<button type="button" class="ans ans--${r.state}${on ? ' on' : ''}" data-ans="${r.id}" ${r.state === 'yes' ? `aria-pressed="${on}"` : 'aria-disabled="true"'}>
      ${thumb56(p)}
      <span class="ans-text"><span class="ans-name">${esc(L(p.name))}</span><span class="ans-sub">${esc(videoSub(p))}</span>${status}</span>
      ${radio}
    </button>`;
  }
  function altHtml(p) {
    const on = run.alt.includes(p.id);
    return `<button type="button" class="ans ans--alt${on ? ' on' : ''}" data-alt="${p.id}" aria-pressed="${on}">
      ${thumb56(p)}
      <span class="ans-text"><span class="ans-name">${esc(L(p.name))}</span><span class="ans-sub">${esc(videoSub(p))}</span><span class="ans-walk">${esc(walkText(p, S.book.range))}</span></span>
      <span class="ans-radio">${ui(on ? 'radio-on-24' : 'radio-off-24', 24)}${on ? ui('check-white-14b', 14, 14, 'ans-check') : ''}</span>
    </button>`;
  }
  // a reply redraws the cards; the keyboard stays on the card it was on
  const paint = () => keepFocus(root, paintNow);
  function paintNow() {
    const done = runDone(run);
    const yes = run.rows.filter((r) => r.state === 'yes').length;
    const none = noneLeft();
    const btn = $('#confirm', root);
    $('#hint', root).hidden = done;
    $('#cancel', root).hidden = none;
    $('#sheet', root).classList.toggle('done', done && !none);
    $('#sheet', root).classList.toggle('none', none);
    if (none) {
      const alts = alternatives(run);
      run.alt ??= alts.slice(0, 2).map((p) => p.id);
      $('#st-title', root).textContent = t('noTableNow');
      $('#st-sub', root).textContent = t('otherNearby');
      $('#answers', root).innerHTML = alts.length ? alts.map(altHtml).join('') : `<p class="empty">${esc(t('noneInRange'))}</p>`;
      const n = run.alt.length;
      btn.disabled = alts.length > 0 && n === 0;
      btn.dataset.act = alts.length ? 'again' : 'others';
      btn.textContent = !alts.length ? t('pickOthers') : n === 0 ? t('pickPlaces') : (S.lang === 'en' ? t(n > 1 ? 'askNs' : 'askN', { n }) : t('askAgainN', { n }));
      map.setPins([
        ...run.rows.map((r) => pinOf(place(r.id), 'none')),
        ...alts.map((p) => pinOf(p, run.alt.includes(p.id) ? 'fill' : 'base')),
      ]);
      return;
    }
    let title = t('checking');
    if (done) title = S.lang === 'en' && yes === 1 ? t('oneHasTable') : t('nHaveTable', { n: yes });
    $('#st-title', root).textContent = title;
    $('#st-sub', root).textContent = summary;
    $('#answers', root).innerHTML = ordered(run).map(rowHtml).join('');
    const chosen = run.chosen && place(run.chosen);
    if (chosen) {
      const name = L(chosen.name);
      btn.disabled = false;
      btn.textContent = S.lang === 'ko' ? t('bookPlace', { name, ro: ro(name) }) : t('bookPlace', { name });
      btn.dataset.act = 'book';
    } else { btn.disabled = true; btn.textContent = t('bookHere'); btn.dataset.act = ''; }
    map.setPins(run.rows.map((r) => pinOf(place(r.id), run.chosen === r.id ? 'fill' : r.state === 'asking' ? 'wait' : r.state === 'no' ? 'none' : 'base')));
  }
  root.addEventListener('click', (e) => {
    const a = e.target.closest('[data-ans]');
    if (a) { choose(a.dataset.ans); return; }
    const alt = e.target.closest('[data-alt]');
    if (alt) { toggleAlt(alt.dataset.alt); return; }
    if (e.target.closest('#cancel')) {
      stopRun();
      S.book.run = null;
      toast(t('requestCanceled'));
      go('/', { replace: true });
      return;
    }
    const btn = e.target.closest('#confirm');
    if (!btn || btn.disabled) return;
    if (btn.dataset.act === 'others') { S.book.run = null; go('/', { replace: true }); return; }
    if (btn.dataset.act === 'again') {
      S.book.picks = run.alt.slice();
      startRun({ tried: run.tried });
      go('/book/wait', { replace: true });
      return;
    }
    if (btn.dataset.act === 'book') confirmBooking();
  });
  const off = onChange((what) => { if (what === 'run') paint(); });
  paint();
  return () => { off(); map.destroy(); };
}

function confirmBooking() {
  const run = S.book.run;
  stopRun();
  const now = seoulNow();
  S.booking = {
    placeId: run.chosen,
    party: S.book.party,
    when: S.book.when,
    date: { m: now.m, d: now.d, h: now.h, min: now.min },
    others: run.rows.length - 1,
  };
  saveBooking();
  S.book.run = null;
  S.book.picks = [];
  S.book.from = null;
  go('/book/done', { replace: true });
}

// The booked hour and minute, with the parts both formats below need
function bookingParts(bk) {
  const d = bk.date || seoulNow();
  let h, min;
  if (HOUR[bk.when]) { h = HOUR[bk.when]; min = 0; }
  else {
    const add = bk.when === '30' ? 30 : bk.when === '60' ? 60 : 0;
    const total = d.h * 60 + (d.min || 0) + add;
    h = Math.floor(total / 60) % 24; min = total % 60;
  }
  const mon = new Date(2026, d.m - 1, 1).toLocaleString('en-US', { month: 'short' });
  return { m: d.m, d: d.d, mon, ampm: t(h >= 12 ? 'pm' : 'am'), h: h % 12 === 0 ? 12 : h % 12, mm: String(min).padStart(2, '0') };
}
// Booking time: "오늘 (11월 29일) 오후 7:00"
export const bookingTime = (bk) => t('todayAt', bookingParts(bk));
// Just the time, for "오후 7:00까지 도착" on the Home booking card
export const bookingClock = (bk) => t('clock', bookingParts(bk));

export function summaryCard(bk) {
  const p = place(bk.placeId);
  return `<div class="summary">
    <div class="sum-row"><span>${esc(t('f_place'))}</span><b>${esc(L(p.name))}</b></div>
    <div class="sum-row"><span>${esc(t('f_time'))}</span><b>${esc(bookingTime(bk))}</b></div>
    <div class="sum-row"><span>${esc(t('f_party'))}</span><b>${esc(partyText(bk.party))}</b></div>
    <div class="sum-row"><span>${esc(t('f_address'))}</span><b>${esc(L(p.address))}</b></div>
  </div>
  ${storeActions(p)}`;
}

// 길찾기 and 가게에 전화, under the booking summary and on the Home booking card
export function storeActions(p) {
  return `<div class="store-actions">
    <button type="button" class="btn-line" data-route="${p.id}">${ui('icon-route-18', 18)}<span>${esc(t('directions'))}</span></button>
    <button type="button" class="btn-line" data-call>${ui('icon-phone-18', 18)}<span>${esc(t('callShop'))}</span></button>
  </div>`;
}

export function bindStoreActions(root) {
  root.addEventListener('click', (e) => {
    const r = e.target.closest('[data-route]');
    if (r) {
      const p = place(r.dataset.route);
      if (p.sample) { toast(t('sampleNoMap')); return; }
      window.open(`https://map.kakao.com/link/to/${encodeURIComponent(p.name.ko)},${p.at[0]},${p.at[1]}`, '_blank', 'noopener');
      return;
    }
    if (e.target.closest('[data-call]')) toast(t('noCall'));
  });
}

export function cancelBookingFlow(after) {
  const bk = S.booking;
  if (!bk) return;
  const p = place(bk.placeId);
  confirmSheet({
    title: t('cancelAsk'),
    body: `${L(p.name)}, ${bookingTime(bk)}`,
    ok: t('cancelBooking'),
    cancel: t('keepIt'),
    onOk: () => { S.booking = null; saveBooking(); toast(t('bookingCanceled')); after?.(); },
  });
}

// ================================================================ 6 확정
export function bookDone(root) {
  setChrome();
  const bk = S.booking;
  if (!bk) { go('/bookings', { replace: true }); return null; }
  const k = Math.min(3, bk.others);
  root.innerHTML = `<div class="scr scr-done">
    <button type="button" class="pill-cancel" id="cancel">${esc(t('cancelBooking'))}</button>
    <div class="done-mark">${ui('done-mark-88', 88)}</div>
    <h1 class="done-title">${esc(t('booked'))}</h1>
    ${summaryCard(bk)}
    ${k > 0 ? `<p class="done-note">${esc(t('othersCanceled', { k: t('num' + k) }))}</p>` : ''}
    <div class="btn-pair btn-pair--bottom">
      <button type="button" class="btn btn-2 btn-2--w140" data-go="/bookings">${esc(t('bookingDetail'))}</button>
      <button type="button" class="btn btn-1" data-go="/home">${esc(t('goHome'))}</button>
    </div>
  </div>`;
  bindLinks(root);
  bindStoreActions(root);
  root.addEventListener('click', (e) => {
    if (e.target.closest('#cancel')) cancelBookingFlow(() => go('/', { replace: true }));
  });
  return null;
}

// ================================================================ jumps used by the presenter panel
export function jumpBook(step) {
  const b = S.book;
  stopRun();
  b.party = 2; b.when = '19'; b.range = 'walk'; b.from = null; b.run = null;
  S.explore.mode = 'video';
  S.explore.chefs = new Set(['baek', 'sung']);
  S.explore.focus = null;
  S.explore.view = 'map';
  S.explore.collapsed = false;
  const three = ['eonyang-dak-kalguksu', 'eoha-bokguk', 'hwanggung-jjajang-dowon'];
  if (step === 'book-when') { b.picks = []; go('/book'); return; }
  if (step === 'book-one') { b.picks = ['hwanggung-jjajang-dowon']; go('/book/choose'); return; }
  if (step === 'book-three') { b.picks = three.slice(); go('/book/choose'); return; }
  if (step === 'book-wait' || step === 'book-pick') {
    b.picks = ['hwanggung-jjajang-dowon', 'eonyang-dak-kalguksu', 'eoha-bokguk'];
    startRun({ answered: step === 'book-pick' ? b.picks : ['hwanggung-jjajang-dowon'] });
    if (step === 'book-pick') b.run.chosen = 'hwanggung-jjajang-dowon';
    go('/book/wait');
    return;
  }
  if (step === 'book-done') {
    const now = seoulNow();
    S.booking = { placeId: 'hwanggung-jjajang-dowon', party: 2, when: '19', date: { m: now.m, d: now.d, h: now.h, min: now.min }, others: 2 };
    saveBooking();
    b.picks = [];
    go('/book/done');
  }
}
