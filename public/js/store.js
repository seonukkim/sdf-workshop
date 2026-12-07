import { makeT } from './i18n.js';

const qs = new URLSearchParams(location.search);

export function lsGet(key, fallback) {
  try {
    const v = localStorage.getItem(key);
    return v ? JSON.parse(v) : fallback;
  } catch {
    return fallback;
  }
}
export function lsSet(key, value) {
  try {
    if (value == null) localStorage.removeItem(key);
    else localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* private mode: keep going without storage */
  }
}

// Language: ?lang= for this page, else what this visitor picked, else the device language
// (Korean when the device is set to Korean, English for everyone else).
const okLang = (v) => (v === 'ko' || v === 'en' ? v : null);
const deviceLang = () => (/^ko\b/i.test(navigator.languages?.[0] || navigator.language || '') ? 'ko' : 'en');

// As Figma v9 draws them: four chefs on the map (1258:3), kitchens A, B and C (1258:538), and 송 셰프, a restaurant
// chef followed for his updates (패스 D 1464:2). Stored under tmc9 so visitors from before v9 start from these.
const DEFAULT_FOLLOWS = { chefs: ['baek', 'sung', 'jung', 'ahn'], origins: ['a', 'b', 'c'], cooks: ['song'] };
// Five chefs are free; more need the pass (₩3,000 a month, Figma 패스 A 1435:2). Owners pay nothing and get no share.
export const FREE_CHEFS = 5;

export const S = {
  data: null,
  lang: okLang(qs.get('lang')) || okLang(lsGet('tmc8.lang', null)) || deviceLang(),
  follows: { ...structuredClone(DEFAULT_FOLLOWS), ...lsGet('tmc9.follows', {}) },
  pass: lsGet('tmc9.pass', false),
  sent: null, // the update 송 사장 sent in this visit (패스 C): { text, at }
  explore: {
    mode: 'video',
    chefs: new Set(['baek', 'sung']),
    origins: new Set(),
    collapsed: false,
    view: 'map',
    focus: null,
  },
  book: { party: 2, when: '19', range: 'walk', picks: [], from: null, run: null },
  booking: lsGet('tmc8.booking', null),
  owner: { profile: lsGet('tmc8.owner', null), dm: null },
};

// A booking only counts for the day it was made (the app shows it as today's booking).
{
  const d = S.booking?.date;
  const now = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Seoul', month: 'numeric', day: 'numeric' }).formatToParts(new Date());
  const m = Number(now.find((x) => x.type === 'month')?.value), day = Number(now.find((x) => x.type === 'day')?.value);
  if (d && (d.m !== m || d.d !== day)) { S.booking = null; lsSet('tmc8.booking', null); }
}

export const t = makeT(() => S.lang);
export const L = (o) => (o == null ? '' : typeof o === 'string' ? o : o[S.lang] ?? o.ko ?? '');

const listeners = new Set();
export const onChange = (fn) => (listeners.add(fn), () => listeners.delete(fn));
export function emit(what) {
  for (const fn of [...listeners]) fn(what);
  window.dispatchEvent(new CustomEvent('tmc:' + what));
}

export function setLang(lang) {
  if (S.lang === lang) return;
  S.lang = lang;
  lsSet('tmc8.lang', lang);
  document.documentElement.lang = lang;
  emit('lang');
}

// Today in Korea, for the lock screen (Figma 1464:186 shows "12월 7일 (월)")
export function seoulDate() {
  const now = new Date();
  const get = (opt, loc = 'en-US') => new Intl.DateTimeFormat(loc, { timeZone: 'Asia/Seoul', ...opt }).format(now);
  return { m: Number(get({ month: 'numeric' })), d: Number(get({ day: 'numeric' })), w: get({ weekday: 'short' }, 'ko-KR'), weekday: get({ weekday: 'long' }), month: get({ month: 'long' }) };
}

export function saveFollows() { lsSet('tmc9.follows', S.follows); }
export function savePass() { lsSet('tmc9.pass', S.pass); }
// the free follows are used up: one more chef needs the pass
export const needsPass = () => !S.pass && S.follows.chefs.length >= FREE_CHEFS;
export function saveBooking() { lsSet('tmc8.booking', S.booking); }
export function saveOwner() { lsSet('tmc8.owner', S.owner.profile); }

// ---------------------------------------------------------------- data lookups
export const place = (id) => S.data.places.find((p) => p.id === id);
export const allChefs = () => [...S.data.chefs, ...S.data.chefSuggestions];
export const chef = (id) => allChefs().find((c) => c.id === id);
export const allOrigins = () => [...S.data.origins, ...S.data.originSuggestions];
export const origin = (id) => allOrigins().find((o) => o.id === id);

export const followedChefs = () => S.follows.chefs.map(chef).filter(Boolean);
export const followedOrigins = () => S.follows.origins.map(origin).filter(Boolean);
export const cook = (id) => (S.data.cooks || []).find((c) => c.id === id);
export const followedCooks = () => (S.follows.cooks || []).map(cook).filter(Boolean);
// updates from the chefs you follow, newest first; the one 송 사장 sends in this visit replaces his sample text
export function updates() {
  const mine = new Set(S.follows.cooks || []);
  return (S.data.news || []).filter((n) => mine.has(n.cook)).map((n) => (S.sent && n.cook === 'song' ? { ...n, text: { ko: S.sent.text, en: S.sent.text }, hoursAgo: 0 } : n));
}

// The owner's own edits (owner screens) replace the bistro's chef card everywhere.
export function chefOf(p) {
  if (!p.chef) return null;
  if (p.owner && S.owner.profile) return { ...p.chef, ...S.owner.profile, line: null };
  return p.chef;
}
export const originsOf = (p) => {
  const c = chefOf(p);
  return c ? [...new Set(c.entries.map((e) => e.org).filter(Boolean))] : [];
};
export const placesForChef = (id) => S.data.places.filter((p) => p.videos?.some((v) => v.chef === id));
export const placesForOrigin = (id) => S.data.places.filter((p) => originsOf(p).includes(id));
export const videoPlaces = () => S.data.places.filter((p) => p.videos);

// Places the map shows for the chefs or kitchens picked on it.
export function visiblePlaces() {
  const ex = S.explore;
  const seen = new Set();
  const out = [];
  const add = (p) => { if (!seen.has(p.id)) { seen.add(p.id); out.push(p); } };
  if (ex.mode === 'video') [...ex.chefs].forEach((id) => placesForChef(id).forEach(add));
  else [...ex.origins].forEach((id) => placesForOrigin(id).forEach(add));
  return out;
}

// The pictograms a place's pin carries (Figma v9): every chef whose video it was in, or the kitchens its chef
// came from, the ones picked on the map first. A pin shows two and counts the rest ("+1").
export function brandsOf(p) {
  const ex = S.explore;
  const asChef = (id) => { const c = chef(id); return c && { kind: 'chef', id: c.id, letter: L(c.initial), icon: c.icon, item: c }; };
  const asOrigin = (id) => { const o = origin(id); return o && { kind: 'origin', id: o.id, letter: o.initial, icon: o.icon, item: o }; };
  const pickedFirst = (ids, picked) => [...ids.filter((id) => picked.has(id)), ...ids.filter((id) => !picked.has(id))];
  const vids = [...new Set((p.videos || []).map((v) => v.chef))];
  const out = vids.length ? pickedFirst(vids, ex.chefs).map(asChef) : pickedFirst(originsOf(p), ex.origins).map(asOrigin);
  return out.filter(Boolean);
}

export const img = (p, size = 480) => {
  if (!p.img) return null;
  return `${p.img}-${p.imgSingle ? 480 : size}.webp`;
};

export function resetDemo() {
  S.booking = null;
  lsSet('tmc8.booking', null);
  S.owner.profile = null;
  lsSet('tmc8.owner', null);
  S.explore = { mode: 'video', chefs: new Set(['baek', 'sung']), origins: new Set(), collapsed: false, view: 'map', focus: null };
  S.book = { party: 2, when: '19', range: 'walk', picks: [], from: null, run: null };
  S.owner.dm = null;
  S.follows = structuredClone(DEFAULT_FOLLOWS);
  saveFollows();
  S.pass = false;
  savePass();
  S.sent = null;
}
