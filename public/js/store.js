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

const DEFAULT_FOLLOWS = { chefs: ['baek', 'sung', 'jung', 'ahn'], origins: ['a', 'b', 'c', 'f'] };

export const S = {
  data: null,
  lang: okLang(qs.get('lang')) || okLang(lsGet('tmc8.lang', null)) || deviceLang(),
  follows: lsGet('tmc8.follows', null) || structuredClone(DEFAULT_FOLLOWS),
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

export function saveFollows() { lsSet('tmc8.follows', S.follows); }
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

// The brands a place is shown under right now (at most two): the picked chefs whose videos it was in,
// or the picked kitchens its chef came from; else its own first chef or kitchen.
export function brandsOf(p) {
  const ex = S.explore;
  const asChef = (id) => { const c = chef(id); return c && { kind: 'chef', id: c.id, letter: L(c.initial), icon: c.icon, item: c }; };
  const asOrigin = (id) => { const o = origin(id); return o && { kind: 'origin', id: o.id, letter: o.initial, icon: o.icon, item: o }; };
  const vids = (p.videos || []).map((v) => v.chef);
  const os = originsOf(p);
  let out = [];
  if (ex.mode === 'video') out = vids.filter((id) => ex.chefs.has(id)).map(asChef);
  else out = os.filter((id) => ex.origins.has(id)).map(asOrigin);
  if (!out.length) out = [vids.length ? asChef(vids[0]) : asOrigin(os[0])];
  return out.filter(Boolean).slice(0, 2);
}
export const brandOf = (p) => brandsOf(p)[0] || null;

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
}
