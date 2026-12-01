// 점주 화면: DM으로 받은 자리 요청 (Figma 837:1736) and the career editor the team added
// (owners write a few career lines and see the places from the same kitchen before saving).

import { S, t, L, place, chefOf, allOrigins, origin, placesForOrigin, saveOwner } from '../store.js';
import { esc, ui, toast, $, ga, keepFocus } from '../util.js';
import { bindLinks, chefBlock, lineageRow, setChrome } from '../ui.js';
import { back } from '../router.js';
import { whenLabel } from './book.js';
import { glyph } from '../glyphs.js';

const OWNER_ID = 'bistro-song';
const later = [];
const clearLater = () => { later.forEach(clearTimeout); later.length = 0; };

// ---------------------------------------------------------------- DM
export function ownerDm(root) {
  setChrome();
  clearLater();
  const store = L(place(OWNER_ID).name);
  root.innerHTML = `<div class="scr scr-dm">
    <header class="dm-head">
      <button type="button" class="dm-back" id="back" aria-label="${esc(t('back'))}">${ui('icon-back-22', 22)}</button>
      ${ui('tmc-icon-32', 32, 32, 'dm-logo')}
      <div class="dm-titles"><h1 class="dm-title">TrustMyChef</h1><p class="dm-sub">${esc(t('dmSub'))}</p></div>
    </header>
    <div class="dm-body" id="dm-body" tabindex="-1"></div>
    <div class="dm-input" aria-hidden="true">${esc(t('message'))}</div>
  </div>`;
  const body = $('#dm-body', root);
  const party = S.lang === 'ko' ? `${S.book.party}명` : `${S.book.party} ${S.book.party === 1 ? 'person' : 'people'}`;
  const when = whenLabel(S.book.when);

  function paint() {
    const a = S.owner.dm; // null | 'yes' | 'no' (+ 'booked', 'nudge' steps after yes)
    const answered = !!a;
    let html = `<p class="dm-time">${esc(t('todayClock', { time: '11:35' }))}</p>
      <div class="msg">
        ${ui('tmc-icon-28', 28, 28, 'msg-ava')}
        <div class="bubble bubble--req">
          <p class="req-label">${esc(t('tableRequest'))}</p>
          <p class="req-party">${esc(party)}</p>
          <p class="req-when">${esc(when)}</p>
          <p class="req-note">${esc(t('dmNote'))}</p>
          <div class="req-btns">
            <button type="button" class="req-yes${answered && a !== 'no' ? ' picked' : ''}" data-dm="yes" ${answered ? 'disabled' : ''}>${esc(t('dmYes'))}</button>
            <button type="button" class="req-no${a === 'no' ? ' picked' : ''}" data-dm="no" ${answered ? 'disabled' : ''}>${esc(t('dmNo'))}</button>
          </div>
        </div>
        <span class="msg-time">11:35</span>
      </div>`;
    if (a) html += `<div class="msg msg--me"><span class="msg-time">11:36</span><div class="bubble bubble--me">${esc(t(a === 'no' ? 'dmNo' : 'dmYes'))}</div></div>`;
    if (a === 'no') html += `<div class="msg">${ui('tmc-icon-28', 28, 28, 'msg-ava')}<div class="bubble bubble--text">${esc(t('dmNoAck'))}</div></div>`;
    if (a === 'booked' || a === 'nudge') {
      html += `<div class="msg">${ui('tmc-icon-28', 28, 28, 'msg-ava')}<div class="bubble bubble--req">
          <p class="req-label">${esc(t('dmBookedTitle'))}</p>
          <p class="req-party">${esc(party)}</p>
          <p class="req-when">${esc(when)}</p>
          <p class="req-foot">${esc(t('dmBookedSub'))}</p>
        </div><span class="msg-time">11:38</span></div>`;
    }
    if (a === 'nudge') {
      html += `<div class="msg">${ui('tmc-icon-28', 28, 28, 'msg-ava')}<div class="bubble bubble--req">
          <p class="req-label">${esc(t('dmCareerTitle'))}</p>
          <p class="req-foot req-foot--dark">${esc(S.lang === 'ko' ? t('dmCareerSub', { store, ga: ga(store) }) : t('dmCareerSub', { store }))}</p>
          <div class="req-btns req-btns--one"><button type="button" class="req-yes" data-go="/owner/profile">${esc(t('writeCareer'))}</button></div>
        </div></div>`;
    }
    body.innerHTML = html;
    body.scrollTop = body.scrollHeight;
  }

  root.addEventListener('click', (e) => {
    if (e.target.closest('#back')) { back('/me'); return; }
    const d = e.target.closest('[data-dm]');
    if (!d || S.owner.dm) return;
    S.owner.dm = d.dataset.dm;
    // the answer buttons turn disabled, so the keyboard moves to the conversation
    keepFocus(root, paint, body);
    if (S.owner.dm === 'yes') {
      later.push(setTimeout(() => { S.owner.dm = 'booked'; paint(); }, 1400));
      later.push(setTimeout(() => { S.owner.dm = 'nudge'; paint(); }, 2600));
    }
  });
  bindLinks(root);
  paint();
  return clearLater;
}

// ---------------------------------------------------------------- career editor
const SOURCES = ['naver', 'instagram', 'shopfront', 'article'];
let saved = false; // copy changes once the owner has saved in this visit

function matchOrigin(text) {
  const k = String(text).replace(/\s+/g, '').toLowerCase();
  if (!k) return null;
  const o = allOrigins().find((x) => [x.name.ko, x.name.en].some((n) => n.replace(/\s+/g, '').toLowerCase() === k));
  return o ? o.id : null;
}

function toEntries(rows) {
  return rows.filter((r) => r.where.trim()).map((r) => ({
    org: matchOrigin(r.where),
    where: { ko: r.where.trim(), en: r.where.trim() },
    note: { ko: r.note.trim(), en: r.note.trim() },
    years: { ko: r.years.trim(), en: r.years.trim() },
    role: { ko: r.role.trim(), en: r.role.trim() },
    source: r.source,
  }));
}

export function ownerProfile(root) {
  setChrome();
  const p = place(OWNER_ID);
  const c = chefOf(p);
  const rows = c.entries.map((e) => ({ where: L(e.where), note: L(e.note), years: L(e.years), role: L(e.role), source: e.source || 'naver' }));
  const store = L(p.name);

  root.innerHTML = `<div class="scr scr-plain scr-career">
    <header class="plain-head">
      <button type="button" class="head-back" id="back" aria-label="${esc(t('back'))}">${ui('icon-back-22', 22)}</button>
      <div class="plain-titles"><h1 class="head-title">${esc(t('careerTitle'))}</h1></div>
    </header>
    <div class="page page--plain page--with-cta">
      <p class="career-intro">${esc(t('careerIntro'))}</p>
      <section class="sec">
        <h2 class="sec-title">${esc(t('chef'))}</h2>
        <div class="owner-who"><span class="avatar44">${glyph('toque')}</span><span class="owner-who-t"><b>${esc(L(c.name))}</b><span>${esc(store)}</span></span></div>
      </section>
      <section class="sec">
        <div class="sec-head"><h2 class="sec-title">${esc(t('career'))}</h2><span class="list-count list-count--muted" id="n"></span></div>
        <div id="entries" class="entries"></div>
        <button type="button" class="opt opt--add" id="add"><span class="plus">+</span>${esc(t('addCareer'))}</button>
      </section>
      <section class="sec">
        <h2 class="sec-title">${esc(t('guestView'))}</h2>
        <div class="preview" id="preview"></div>
      </section>
      <section class="sec" id="lineage"></section>
    </div>
    <div class="bottom-bar"><button type="button" class="btn btn-1" id="save">${esc(t('save'))}</button></div>
  </div>`;

  function entryHtml(r, i) {
    const f = (k) => `<label class="fld"><span class="fld-k">${esc(t('e_' + k))}</span><input data-i="${i}" data-k="${k}" value="${esc(r[k])}" placeholder="${esc(t('p_' + k))}" maxlength="40"></label>`;
    return `<div class="entry">
      ${f('where')}${f('note')}
      <div class="fld-pair">${f('years')}${f('role')}</div>
      <p class="fld-k fld-k--src">${esc(t('e_source'))}</p>
      <div class="opts opts--wrap opts--sm">${SOURCES.map((s) => `<button type="button" class="opt${r.source === s ? ' on' : ''}" aria-pressed="${r.source === s}" data-i="${i}" data-src="${s}">${esc(t('s_' + s))}</button>`).join('')}</div>
      ${rows.length > 1 ? `<button type="button" class="text-btn text-btn--sm" data-remove="${i}">${esc(t('remove'))}</button>` : ''}
    </div>`;
  }
  function preview() {
    const entries = toEntries(rows);
    if (!entries.length) return `<p class="empty empty--left">${esc(t('needWhere'))}</p>`;
    return chefBlock({ ...c, line: null, entries }, { link: false });
  }
  function lineage() {
    const entries = toEntries(rows);
    const o = entries.map((e) => e.org).find(Boolean);
    if (!o) return '';
    const others = placesForOrigin(o).filter((x) => x.id !== OWNER_ID).sort((a, b) => a.walk - b.walk);
    const name = L(origin(o).name);
    const text = saved
      ? (S.lang === 'ko' ? t('lineageIn', { store, ga: ga(store) }) : t('lineageIn', { store }))
      : t('lineageAlready', { n: others.length, store });
    return `<div class="sec-head"><h2 class="sec-title">${esc(t('lineageTitle', { origin: name }))}</h2><a class="sec-link" href="/origin/${o}" data-go="/origin/${o}">${esc(t('seeOnMap'))}</a></div>
      <p class="page-sub page-sub--tight">${esc(text)}</p>
      <div class="rows">${others.map(lineageRow).join('')}</div>`;
  }
  function paintAll() {
    $('#entries', root).innerHTML = rows.map(entryHtml).join('');
    $('#add', root).hidden = rows.length >= 3;
    $('#n', root).textContent = `${rows.length}/3`;
    paintLive();
  }
  function paintLive() {
    $('#preview', root).innerHTML = preview();
    $('#lineage', root).innerHTML = lineage();
  }

  root.addEventListener('input', (e) => {
    const inp = e.target.closest('input[data-k]');
    if (!inp) return;
    rows[Number(inp.dataset.i)][inp.dataset.k] = inp.value;
    if (inp.value.trim()) inp.removeAttribute('aria-invalid');
    paintLive();
  });
  root.addEventListener('click', (e) => {
    if (e.target.closest('#back')) { back('/me'); return; }
    const s = e.target.closest('[data-src]');
    if (s) { rows[Number(s.dataset.i)].source = s.dataset.src; keepFocus(root, paintAll); return; }
    const r = e.target.closest('[data-remove]');
    if (r) { rows.splice(Number(r.dataset.remove), 1); keepFocus(root, paintAll, () => $('#add', root)); return; }
    if (e.target.closest('#add')) {
      if (rows.length < 3) rows.push({ where: '', note: '', years: '', role: '', source: 'naver' });
      paintAll();
      // from the keyboard (Enter or Space), go straight into the new entry; a tap does not pop up the keyboard
      if (e.detail === 0) $(`input[data-i="${rows.length - 1}"][data-k="where"]`, root)?.focus();
      return;
    }
    if (e.target.closest('#save')) {
      const entries = toEntries(rows);
      if (!entries.length) {
        toast(t('needWhere'));
        const first = $('input[data-k="where"]', root);
        first?.setAttribute('aria-invalid', 'true');
        first?.focus();
        return;
      }
      S.owner.profile = { entries };
      saveOwner();
      saved = true;
      toast(t('saved'));
      paintLive();
    }
  });
  bindLinks(root);
  paintAll();
  return null;
}

export function resetOwnerCopy() { saved = false; }
