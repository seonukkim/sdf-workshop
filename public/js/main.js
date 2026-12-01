import { S, onChange, origin } from './store.js';
import { route, initRouter, render } from './router.js';
import { explore, showOriginOnMap } from './screens/explore.js';
import { placePage } from './screens/place.js';
import { bookWait, bookDone } from './screens/book.js';
import { home, bookings, me, search } from './screens/tabs.js';
import { ownerDm, ownerProfile } from './screens/owner.js';
import { initPanel } from './panel.js';

route(/^\/$/, explore);
route(/^\/home$/, home);
route(/^\/bookings$/, bookings);
route(/^\/me$/, me);
route(/^\/search$/, search);
route(/^\/place\/([\w-]+)$/, placePage);
// A kitchen's alumni open on the map with their pins, not on a separate list page.
route(/^\/origin\/([\w-]+)$/, (root, id) => {
  if (origin(id)) showOriginOnMap(id);
  history.replaceState(history.state, '', '/');
  return explore(root);
});
// Booking starts on the map: /book opens the conditions over it, and places are picked in its lower half.
route(/^\/book(\/choose)?$/, (root, choose) => {
  if (!choose) S.book.openWhen = true;
  history.replaceState(history.state, '', '/');
  return explore(root);
});
route(/^\/book\/wait$/, bookWait);
route(/^\/book\/done$/, bookDone);
route(/^\/owner$/, ownerDm);
route(/^\/owner\/profile$/, ownerProfile);

// Wide screens show the phone in a frame (with the Figma status bar); phones get the app full screen.
const FRAMED = window.matchMedia('(min-width: 600px)');
const WIDE = window.matchMedia('(min-width: 1100px)');

function layout() {
  document.body.classList.toggle('framed', FRAMED.matches);
  document.body.classList.toggle('wide', WIDE.matches);
  const s = FRAMED.matches ? Math.max(0.6, Math.min(1.25, (window.innerHeight - 48) / 852)) : 1;
  document.documentElement.style.setProperty('--s', s.toFixed(4));
}

async function boot() {
  document.documentElement.lang = S.lang;
  layout();
  window.addEventListener('resize', layout);
  try {
    const res = await fetch('/data/tmc.json');
    S.data = await res.json();
  } catch {
    document.getElementById('app').innerHTML = '<p class="empty">데이터를 불러오지 못했어요. 새로고침해 주세요. / Could not load data. Please reload.</p>';
    return;
  }
  initRouter();
  onChange((what) => { if (what === 'lang') render(); });
  if (WIDE.matches) initPanel();
  else WIDE.addEventListener('change', () => { if (WIDE.matches && !document.querySelector('#panel .panel-in')) initPanel(); }, { once: true });
}

boot();
