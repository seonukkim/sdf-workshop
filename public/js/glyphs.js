// Brand pictograms. Each chef, channel and kitchen has one small drawing that stands for what it is
// known for, used wherever the brand appears: map pins, list rows, brand cards and avatars. Real people
// get an object, never a face. Drawn for this prototype on a 24 unit grid, white on the circle; parts
// with class k are cut out in the circle's own colour (--g-bg), so they read as holes.

const LINE = 'fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"';
const CUT = 'class="ks" fill="none" stroke-linecap="round"';

export const GLYPHS = {
  // 백종원, cook and food entrepreneur: a pot with its lid on
  pot: `<path d="M10.5 4.2h3a1 1 0 0 1 1 1v.9h-5v-.9a1 1 0 0 1 1-1z"/>
    <path d="M4.6 9.6C5.3 7.4 8.3 6 12 6s6.7 1.4 7.4 3.6z"/>
    <rect x="2" y="10.4" width="20" height="2.2" rx="1.1"/>
    <path d="M4.8 13.4h14.4v3.4a3 3 0 0 1-3 3H7.8a3 3 0 0 1-3-3z"/>`,

  // 성시경, singer with an eating show: a stage microphone
  mic: `<rect x="8.5" y="2.5" width="7" height="11.5" rx="3.5"/>
    <path ${CUT} stroke-width="1.2" d="M10.4 6.6h3.2M10.4 9h3.2"/>
    <path ${LINE} stroke-width="2" d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3M8.5 21h7"/>`,

  // 정호영, Japanese food: a rice ball wrapped in seaweed
  onigiri: `<path d="M12 3.6c1.2 0 2.3.6 3 1.6l5.6 9.6c1.5 2.6-.4 5.6-3.4 5.6H6.8c-3 0-4.9-3-3.4-5.6L9 5.2c.7-1 1.8-1.6 3-1.6z"/>
    <rect class="k" x="8.2" y="13.2" width="7.6" height="5.9" rx=".6"/>`,

  // 안성재, fine dining: a cloche on a tray
  cloche: `<circle cx="12" cy="5.6" r="1.7"/>
    <path d="M3.8 16.2a8.2 8.2 0 0 1 16.4 0z"/>
    <rect x="2" y="17.2" width="20" height="2.4" rx="1.2"/>
    <path ${CUT} stroke-width="1.5" d="M7.4 13.6a5 5 0 0 1 2.9-3"/>`,

  // 최현석, known for sprinkling salt from high up: a tipped salt shaker
  salt: `<g transform="translate(13.4 9.1) rotate(-135) scale(1.18)">
    <path d="M-3-4.2C-3-6-1.7-7.2 0-7.2S3-6 3-4.2z"/>
    <rect x="-3.3" y="-3.5" width="6.6" height="1.6" rx=".6"/>
    <path d="M-3-1.2H3l.9 6.5A1.5 1.5 0 0 1 2.4 7h-4.8a1.5 1.5 0 0 1-1.5-1.7z"/></g>
    <circle cx="5.5" cy="18" r="1.3"/><circle cx="9.3" cy="18.9" r="1.15"/><circle cx="6.8" cy="21.7" r="1.15"/>`,

  // 이연복, Chinese food: a wok with three pieces tossed above it (drawn after Figma v9 1448:2)
  wok: `<g transform="scale(1.0909)"><path d="M1.5 9.5h16c0 4.4-3.6 8-8 8s-8-3.6-8-8z"/>
    <path d="M17 9.5l3.6-1.3c.6-.2 1.1.1 1.2.6.1.5-.2 1-.7 1.2l-3.7 1.3z"/>
    <circle cx="7.5" cy="5.7" r="1.5"/><circle cx="11.5" cy="3.7" r="1.3"/><circle cx="14.7" cy="6.3" r="1.1"/>
    <path ${CUT} stroke-width="1.5" d="M4.5 11.8q.3 1.8 2.1 2.9"/></g>`,

  // 또간집, "the place I went back to": a house inside a turning arrow
  again: `<path ${LINE} stroke-width="2" d="M20 12a8 8 0 1 1-2.34-5.66"/>
    <path stroke="currentColor" stroke-width="1" stroke-linejoin="round" d="M15.47 7.55l3.4-3.4.42 3.82z"/>
    <path d="M12 8l3.6 3.2v4.2a.6.6 0 0 1-.6.6H9a.6.6 0 0 1-.6-.6v-4.2z"/>
    <rect class="k" x="11" y="12.6" width="2" height="3.4"/>`,

  // Restaurant A, French: a glass of wine
  wine: `<path ${LINE} stroke-width="1.8" d="M7 3h10c.3 1.5.4 2.9.4 4.1 0 3-2.4 5.5-5.4 5.5s-5.4-2.5-5.4-5.5c0-1.2.1-2.6.4-4.1z"/>
    <path d="M6.9 8.2h10.2c-.4 2.5-2.5 4.3-5.1 4.3s-4.7-1.8-5.1-4.3z"/>
    <path ${LINE} stroke-width="1.8" d="M12 12.8V19"/>
    <path ${LINE} stroke-width="2" d="M8.4 20h7.2"/>`,

  // Restaurant B, Korean fine dining: a spoon and chopsticks
  sujeo: `<ellipse cx="8" cy="6.4" rx="3" ry="3.9"/>
    <path ${LINE} stroke-width="2" d="M8 10v10.4"/>
    <path d="M13.4 2.6h2l-.35 18.4h-1.3zM17 2.6h2l-.35 18.4h-1.3z"/>`,

  // School C: a graduation cap
  school: `<g transform="translate(0 .4)">
    <path d="M12 4.5 22 9l-10 4.5L2 9z"/>
    <path d="M6.5 11.6v4.2c0 1.6 2.5 3 5.5 3s5.5-1.4 5.5-3v-4.2L12 14.1z"/>
    <path ${LINE} stroke-width="1.5" d="M20 9.6v5.2"/><circle cx="20" cy="15.8" r="1.2"/></g>`,

  // Bakery F: a scored loaf
  bread: `<g transform="translate(0 -.5)">
    <path d="M3 16.5C3 10.5 7 6.5 12 6.5s9 4 9 10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>
    <path ${CUT} stroke-width="1.7" d="M7.6 14.2l2.2-3.4M11 14.2l2.2-3.4M14.4 14.2l2.2-3.4"/></g>`,

  // Restaurant D, Italian: a slice of pizza
  pizza: `<path d="M4.2 7.6 12 21.2l7.8-13.6C17.6 6.2 14.9 5.4 12 5.4S6.4 6.2 4.2 7.6z"/>
    <path d="M3.4 5.4C5.8 3.6 8.8 2.6 12 2.6s6.2 1 8.6 2.8l-.9 1.5C17.4 5.3 14.8 4.4 12 4.4S6.6 5.3 4.3 6.9z"/>
    <circle class="k" cx="10.2" cy="9.8" r="1.5"/><circle class="k" cx="14.2" cy="11.2" r="1.3"/><circle class="k" cx="12" cy="15.2" r="1.2"/>`,

  // Hotel E: a bed, the sign maps use for hotels
  bed: `<g transform="translate(0 -1)">
    <rect x="2.5" y="6" width="2.4" height="14" rx="1.2"/>
    <rect x="2.5" y="14" width="19" height="3.2" rx=".8"/>
    <rect x="19.1" y="14" width="2.4" height="6" rx="1.2"/>
    <rect x="6.2" y="10.2" width="4.6" height="2.8" rx="1.4"/>
    <path d="M11.8 9.6h6.4a3.3 3.3 0 0 1 3.3 3.3v.3h-9.7z"/></g>`,

  // Food for the example places that have no photo (shown on their tiles instead of a letter)
  pasta: `<g transform="translate(16.6 6.2) rotate(38)">
      <path ${LINE} stroke-width="1.3" d="M-2.2-4.2v3.1a2.2 2.2 0 0 0 4.4 0v-3.1M0-4.2v6.4"/>
      <path ${LINE} stroke-width="1.7" d="M0 2.2v8"/></g>
    <path class="ks" stroke-width="1.2" d="M4 12.2c.4-2.6 1.9-4 3.7-4 .9 0 1.6.4 2.2 1 .6-1 1.7-1.6 2.9-1.6s2.3.6 2.9 1.6c.6-.6 1.3-1 2.2-1 1.8 0 3.3 1.4 3.7 4z"/>
    <path d="M3 13.2h18c0 3.9-4 7-9 7s-9-3.1-9-7z"/>`,
  coffee: `<path d="M4 8h13v5.5a5.5 5.5 0 0 1-5.5 5.5h-2A5.5 5.5 0 0 1 4 13.5z"/>
    <path ${LINE} stroke-width="1.8" d="M17 10h1.2a2.8 2.8 0 0 1 0 5.6H17M8 2.6c-.8.9-.8 1.9 0 2.8M12.5 2.6c-.8.9-.8 1.9 0 2.8"/>
    <rect x="2.5" y="20" width="17" height="1.8" rx=".9"/>`,
  burger: `<g transform="translate(0 -.8)">
    <path d="M3.5 10.5C3.5 6.4 7.3 4 12 4s8.5 2.4 8.5 6.5a.9.9 0 0 1-.9.9H4.4a.9.9 0 0 1-.9-.9z"/>
    <ellipse class="k" cx="9" cy="7.4" rx=".9" ry=".5"/><ellipse class="k" cx="12.4" cy="6.2" rx=".9" ry=".5"/><ellipse class="k" cx="15.4" cy="7.6" rx=".9" ry=".5"/>
    <path ${LINE} stroke-width="1.8" d="M3.4 13.6c1.4 0 1.4 1.2 2.9 1.2s1.4-1.2 2.9-1.2 1.4 1.2 2.9 1.2 1.4-1.2 2.9-1.2 1.4 1.2 2.9 1.2 1.4-1.2 2.7-1.2"/>
    <rect x="3" y="15.8" width="18" height="2.4" rx="1.2"/>
    <path d="M3.5 19.2h17v.6a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2z"/></g>`,
  croissant: `<path d="M2.5 17.5C3 11 7 6.5 12 6.5s9 4.5 9.5 11c-2.6-2.6-5.9-4-9.5-4s-6.9 1.4-9.5 4z"/>
    <path ${CUT} stroke-width="1.3" d="M9.36 13.76 8.48 7.31M14.64 13.76l.88-6.45M5.93 14.97 4.62 10.82M18.07 14.97l1.31-4.15"/>`,
  toast: `<path d="M6.5 20V11.1A4.6 4.6 0 0 1 4 7.1C4 4.7 7.6 3 12 3s8 1.7 8 4.1a4.6 4.6 0 0 1-2.5 4V20a1 1 0 0 1-1 1h-9a1 1 0 0 1-1-1z"/>
    <path ${CUT} stroke-width="1.3" d="M8.5 18.6V10.4C7 9.8 6.1 8.7 6.1 7.4 6.1 5.9 8.6 5 12 5s5.9.9 5.9 2.4c0 1.3-.9 2.4-2.4 3v8.2z"/>`,

  // A restaurant's own chef (a person, not a brand): a chef's hat
  toque: `<circle cx="8" cy="9.6" r="3.4"/><circle cx="12" cy="7.6" r="4"/><circle cx="16" cy="9.6" r="3.4"/>
    <rect x="6.4" y="9.6" width="11.2" height="6"/>
    <path ${CUT} stroke-width="1.3" d="M10 12.6v3M14 12.6v3"/>
    <rect x="6.4" y="16.4" width="11.2" height="3.6" rx=".8"/>`,
};

export function glyph(name) {
  const g = GLYPHS[name];
  return g ? `<svg class="glyph glyph--${name}" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${g}</svg>` : '';
}

// What goes inside a brand's circle: its pictogram, or its initial (already escaped) if it has none.
export const face = (icon, letter = '') => glyph(icon) || letter;
