// Map: Leaflet with OpenStreetMap tiles at zoom 17, the same view as the Figma frames
// (the blue dot sits where Figma puts it). Without Leaflet (offline) it falls back to the
// Figma map picture with the pins drawn on top.

import { esc } from './util.js';
import { face } from './glyphs.js';

const TILE = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';
const STATIC = { src: '/img/ui/map-guyeong-z17.png', w: 393, h: 852, ox: 295, oy: 350 };

// A pin (Figma v9): the pictogram of who recommended the place, then the dish (or, for a chef's own place, the
// kind of place). Two recommenders overlap, the first in front with a white ring; more than two add "+1".
// state: base, view (orange, pictogram turned white; big = the larger video pin of 1258:331), fill (picked
// in booking: a check instead of the pictogram), wait (55%) and none (30%).
export function pinHtml(p) {
  const st = p.state || 'base';
  let lead = '';
  if (st === 'fill') lead = '<span class="pin-check"><img src="/img/ui/pin-check-bg-18.svg" width="18" height="18" alt=""><img class="pin-check-mark" src="/img/ui/pin-check-11.svg" width="11" height="11" alt=""></span>';
  else if (p.marks?.length) {
    const more = p.marks.length - 2;
    lead = `<span class="marks">${p.marks.slice(0, 2).map((m) => `<span class="mark">${face(m.icon, esc(m.letter))}</span>`).join('')}</span>${more > 0 ? `<span class="marks-more">+${more}</span>` : ''}`;
  }
  return `<div class="pin pin--${st}${p.big && st === 'view' ? ' pin--big' : ''}" data-pin="${esc(p.id)}"><span class="pin-pill">${lead}<span class="pin-label">${esc(p.label)}</span></span><span class="pin-tip"></span></div>`;
}

const Z = { base: 0, wait: 0, none: -10, view: 400, fill: 300 };

/**
 * opts: { origin:[lat,lon], zoom, at:(w,h)=>[x,y] where the origin should sit, pins:[{id,at,label,state}],
 *         onPin(id), onMap(), interactive }
 */
export function mountMap(el, opts) {
  if (window.L) return leaflet(el, opts);
  return staticMap(el, opts);
}

function leaflet(el, opts) {
  const L = window.L;
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches; // no tile fades or zoom slides
  const map = L.map(el, {
    fadeAnimation: !still,
    zoomAnimation: !still,
    markerZoomAnimation: !still,
    zoomControl: false,
    attributionControl: false,
    scrollWheelZoom: false,
    dragging: opts.interactive !== false,
    touchZoom: opts.interactive !== false,
    doubleClickZoom: opts.interactive !== false,
    boxZoom: false,
    keyboard: false,
    tap: false,
  });
  L.tileLayer(TILE, { maxZoom: 19, minZoom: 13 }).addTo(map);

  const me = L.marker(opts.origin, {
    icon: L.divIcon({ className: 'me-wrap', html: '<img src="/img/ui/my-location.svg" width="44" height="44" alt="">', iconSize: [44, 44], iconAnchor: [22, 22] }),
    keyboard: false, interactive: false, zIndexOffset: -100,
  }).addTo(map);
  void me;

  const layer = L.layerGroup().addTo(map);
  let current = opts;

  function center() {
    const size = map.getSize();
    if (!size.x || !size.y) return;
    const [x, y] = current.at(size.x, size.y);
    const z = current.zoom;
    const p = map.project(current.origin, z).subtract(L.point(x - size.x / 2, y - size.y / 2));
    map.setView(map.unproject(p, z), z, { animate: false });
  }

  function draw() {
    layer.clearLayers();
    for (const p of current.pins) {
      const m = L.marker(p.at, {
        icon: L.divIcon({ className: 'pin-wrap', html: pinHtml(p), iconSize: [0, 0], iconAnchor: [0, 0] }),
        keyboard: false,
        bubblingMouseEvents: false,
        zIndexOffset: Z[p.state || 'base'] ?? 0,
      }).addTo(layer);
      if (current.onPin) m.on('click', (e) => { L.DomEvent.stop(e); current.onPin(p.id); });
    }
  }

  map.on('click', () => current.onMap?.());
  const ro = new ResizeObserver(() => { map.invalidateSize({ pan: false }); center(); });
  ro.observe(el);
  center();
  draw();

  return {
    setPins(pins) { current = { ...current, pins }; draw(); },
    recenter(o = {}) { current = { ...current, ...o }; center(); },
    destroy() { ro.disconnect(); map.remove(); },
  };
}

// Web Mercator pixels at a zoom level, relative to the origin
function offset(origin, at, zoom) {
  const s = 256 * 2 ** zoom;
  const px = (lon) => ((lon + 180) / 360) * s;
  const py = (lat) => {
    const r = (lat * Math.PI) / 180;
    return ((1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2) * s;
  };
  return [px(at[1]) - px(origin[1]), py(at[0]) - py(origin[0])];
}

function staticMap(el, opts) {
  let current = opts;
  el.classList.add('map-static');
  el.innerHTML = `<img class="map-static-img" src="${STATIC.src}" width="${STATIC.w}" height="${STATIC.h}" alt=""><div class="map-static-me"><img src="/img/ui/my-location.svg" width="44" height="44" alt=""></div><div class="map-static-pins"></div>`;
  const pinsEl = el.querySelector('.map-static-pins');

  function draw() {
    const w = el.clientWidth || 393, h = el.clientHeight || 852;
    const [x, y] = current.at(w, h);
    const imgEl = el.querySelector('.map-static-img');
    imgEl.style.left = `${x - STATIC.ox}px`;
    imgEl.style.top = `${y - STATIC.oy}px`;
    const meEl = el.querySelector('.map-static-me');
    meEl.style.left = `${x - 22}px`;
    meEl.style.top = `${y - 22}px`;
    pinsEl.innerHTML = current.pins.map((p) => {
      const [dx, dy] = offset(current.origin, p.at, current.zoom);
      return `<div class="pin-wrap" style="left:${x + dx}px;top:${y + dy}px;z-index:${500 + (Z[p.state || 'base'] ?? 0)}">${pinHtml(p)}</div>`;
    }).join('');
  }
  const onClick = (e) => {
    const pin = e.target.closest('[data-pin]');
    if (pin) current.onPin?.(pin.dataset.pin);
    else current.onMap?.();
  };
  el.addEventListener('click', onClick);
  const ro = new ResizeObserver(draw);
  ro.observe(el);
  draw();
  return {
    setPins(pins) { current = { ...current, pins }; draw(); },
    recenter(o = {}) { current = { ...current, ...o }; draw(); },
    destroy() { ro.disconnect(); el.removeEventListener('click', onClick); el.innerHTML = ''; },
  };
}
