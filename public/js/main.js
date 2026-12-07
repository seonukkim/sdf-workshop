import { S, t, onChange, origin } from './store.js';
import { esc } from './util.js';
import { route, initRouter, render } from './router.js';
import { explore, showOriginOnMap } from './screens/explore.js';
import { placePage } from './screens/place.js';
import { bookWhen, bookChoose, bookWait, bookDone } from './screens/book.js';
import { home, chefs, bookings, me, search, newsList } from './screens/tabs.js';
import { ownerDm, ownerProfile } from './screens/owner.js';
import { newsPage, composePage, lockPage } from './screens/pass.js';
import { initPanel } from './panel.js';

route(/^\/$/, explore);
route(/^\/home$/, home);
route(/^\/chefs$/, chefs);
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
// Booking (Figma v9): its own screens, from the map's 예약하기 button.
route(/^\/book$/, bookWhen);
route(/^\/book\/choose$/, bookChoose);
route(/^\/book\/wait$/, bookWait);
route(/^\/book\/done$/, bookDone);
route(/^\/owner$/, ownerDm);
route(/^\/owner\/profile$/, ownerProfile);
// The pass (Figma v9 패스 frames): chef updates, the owner writing one, and the push on a follower's lock screen.
route(/^\/news$/, newsList);
route(/^\/news\/([\w-]+)$/, newsPage);
route(/^\/owner\/news$/, composePage);
route(/^\/alert$/, lockPage);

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
    const app = document.getElementById('app');
    app.innerHTML = `<div class="empty"><p>${esc(t('loadErr'))}</p><button type="button" class="text-btn" id="retry">${esc(t('retry'))}</button></div>`;
    app.querySelector('#retry').addEventListener('click', () => location.reload());
    return;
  }
  initRouter();
  onChange((what) => { if (what === 'lang') render(); });
  if (WIDE.matches) initPanel();
  else WIDE.addEventListener('change', () => { if (WIDE.matches && !document.querySelector('#panel .panel-in')) initPanel(); }, { once: true });
}

// The sideways strips (chef circles, conditions, options) hide their scrollbars, so with a mouse the wheel moves
// them sideways; at either end the wheel scrolls the page as usual. Trackpads already scroll sideways.
document.addEventListener('wheel', (e) => {
  if (e.ctrlKey || Math.abs(e.deltaX) >= Math.abs(e.deltaY)) return;
  const strip = e.target.closest?.('.cond, .opts, .av-row, .mychefs');
  if (!strip || strip.scrollWidth <= strip.clientWidth + 1) return;
  const end = strip.scrollWidth - strip.clientWidth - 1;
  if ((e.deltaY < 0 && strip.scrollLeft <= 0) || (e.deltaY > 0 && strip.scrollLeft >= end)) return;
  e.preventDefault();
  strip.scrollLeft += e.deltaY * (e.deltaMode === 1 ? 16 : 1);
}, { passive: false });

boot();
