# DESIGN.md: TrustMyChef

The design rules of this prototype, written in the DESIGN.md format used on getdesign.md (the nine sections of Google Stitch). The source of truth is the Figma page "Persona × UI | 11/24" (file *Service Design Fundamentals*). The values below are the ones in `public/css/tmc.css`. Corner radii are the one planned change from the board: 4, 6 and 8 px, asked for by the team on 2026-11-29.

## 1. Visual Theme & Atmosphere

A map first utility for people who pick restaurants by the chef. White surfaces, navy ink and a single warm orange for actions and selection. Trust comes from information (a chef's career line and where that claim comes from), so text carries the screen and decoration stays out: no gradients, no emoji, no illustration.

The unit of trust is the brand: a chef (백종원, 성시경) or a kitchen (Restaurant A, Bakery F). A brand has one mark: a small drawing of what it is known for, white on a black circle (a pot for 백종원, a microphone for 성시경, a loaf for Bakery F). The mark sits on the brand's card and on every place tied to it, so the map shows who vouches for what at a glance. The map screen is half brands, half booking: the upper half finds places through brands, the lower half asks them for a table.

## 2. Color Palette & Roles

| Token | Value | Role |
|---|---|---|
| `--brand` | #CC4410 | primary buttons, selected state, pins, lineage chip text |
| `--brand-tint` | #FFF3EC | selected option fill, active nav pill, places without a photo |
| `--brand-10` | rgba(204, 68, 16, .1) | lineage chip and status chip fill |
| `--ink` | #1D2B42 | titles, body text, brand marks |
| `--ink-2` | #3A4658 | second line on cards |
| `--ink-3` | #5C6A7E | supporting text, labels, secondary links |
| `--ink-5` | #68788E | bottom nav labels |
| `--ink-4` | #8A97A8 | walk time, placeholders, inactive segments |
| `--src` | #8C99A8 | source lines ("출처") |
| `--line` | #E6E9EE | borders and dividers |
| `--fill` | #F5F6F8 | inputs, secondary button |
| `--seg` | #F1F2F5 | segmented control track, brands not followed yet |
| `--off` | #E9ECF0 | disabled button |
| `--map` | #F2EFE9 | map background before tiles load |
| `--nav-ico` | #4A5568 | bottom nav icons that are not selected |

One accent only. Text inside the app is navy, never pure black; the presenter panel copies the Figma persona board, which uses black.

## 3. Typography Rules

Noto Sans KR 400, 500 and 700 from Google Fonts, then system-ui, Apple SD Gothic Neo and Malgun Gothic. Korean wraps by word (`word-break: keep-all`).

| Role | Size / line | Weight | Where |
|---|---|---|---|
| Done title | 24 / 38 | 700 | booking done, order done |
| Page title | 22 / 32 | 700 | tabs, place name |
| Sheet title | 20 / 30 | 700 | bottom sheets |
| Flow header | 18 / 28 | 700 | booking steps |
| Section title | 16 / 24 | 700 | sections, card titles |
| Body | 15 / 22 | 400, 500 | rows, menu, names |
| Body small | 14 / 22 | 400 | descriptions, summary rows |
| Caption | 13 / 20 | 500 | chips, options, links |
| Meta | 12 / 18 | 400 | walk time, sources, tile lines |
| Avatar label | 10 / 12 | 400, 500 | chef and kitchen avatars |
| Map credit | 9 / 12 | 400 | OpenStreetMap |

## 4. Component Stylings

- **Primary button** `.btn.btn-1`: 56 px high, full width, brand fill, white 15 / 24 at 500, 8 px corners. Secondary `.btn-2` uses `--fill`. Outline `.btn-line` is 48 px with a 1 px `--line` border.
- **Floating button** `.fab`: 48 px, brand, `--shadow-1`, over the map only.
- **Options** `.opt`: 40 px (34 px small), 1 px `--line`, 6 px corners; selected is a 1.5 px brand border on `--brand-tint` with brand text.
- **Cards**: white, 8 px corners, 16 px padding. On a white page they get a 1 px `--line` border (`.bk-card`, `.summary`, `.entry`); over the map they get `--shadow-1` instead (`.place-card`).
- **Thumbnails**: 48 px in rows, 56 px in answer and booking cards, 112 × 64 in the pin card; 4 px corners. A place without a photo shows a drawing of its food in `--brand` on `--brand-tint`.
- **Brand card** `.brand-card`: 60 px high, as wide as its text from 150 to 220 px, 1 px `--line`, 8 px corners; a 34 px mark, the name (14 / 20 at 700) and who the brand is (11 / 16, `--ink-3`). Picked: 1.5 px brand border on `--brand-tint`. The cards sit in the map card and scroll sideways.
- **Brand mark** `.mark`: a black (`--ink`) circle with the brand's pictogram in white, 18 px on pins, 16 px in rows, 34 px on cards. Up to two marks overlap with a white ring when two brands vouch for one place.
- **Pictograms** `js/glyphs.js`: drawn for this prototype on a 24 unit grid, filled shapes with strokes of about 2 units; cut-outs take the circle's own color (`--g-bg`) so they read as holes. Each one names a brand or a food; none is decoration. Real people get an object they are known for, never a face: 백종원 a pot, 성시경 a microphone, 정호영 a rice ball, 안성재 a cloche, 최현석 a salt shaker, 이연복 a wok over a flame, 또간집 a house inside a turning arrow. Kitchens get their food or trade: A a wine glass, B a spoon and chopsticks, C a graduation cap, D a slice of pizza, E a bed, F a loaf. A restaurant's own chef wears a chef's hat. Avatars show the same drawing in white on orange. The drawing fills 70% of a mark and about 60% of an avatar or card mark.
- **Chips** (`.lineage-chip`, `.status-chip`, `.time-chip`): 4 px corners.
- **Pins**: 26 px label with a 1.5 px brand border and 4 px corners, pointer below; the brand marks lead the label. A picked place turns orange.
- **Circles**: avatars (44 and 40 px), play button, location dot, radio buttons. Nothing else is round.
- **Bottom sheet**: 8 px top corners, 40 × 4 grabber, black scrim at 35%. A sheet opened over a screen (`openSheet`) is a dialog: its title names it, it takes focus when it opens, the grabber, the scrim and Escape close it, the screen behind it is inert, and focus goes back to the control that opened it.
- **States**: at rest nothing differs from Figma. A pressed control dims to 72%, a pressed row or card fills with `--fill`; with a mouse, options, chips, brand cards and outline buttons darken their border to `--ink-4`. Keyboard focus is a 2 px `--brand` ring, drawn inside the control within sideways strips and lists so it is not cut off. Text fields on screens Figma does not draw show focus like `.fld input`: a `--brand` edge on white.
- **Toast**: navy at 94%, 6 px corners, white 14 / 20.
- **Source line**: "출처" in 500, then plain text, 12 px `--src`, directly under the claim it backs (career lines).
- **Table request half** `.sheet--ask`: the bottom sheet from 55% of the screen height down to the nav. Title "한 번에 자리 묻기", the condition chips, the places with their marks and a radio, and the primary button over a white fade.

## 5. Layout Principles

Frame 393 × 852. 16 px side gutter everywhere. 28 px between sections, 12 px from a section title to its content. Bottom nav is 72 px plus the safe area, four tabs. The main action sits in a fixed bottom bar with 20 px padding. List rows have 8 px vertical padding and a divider that starts at 84 px. On the map screen the upper 55% belongs to the brands and the map, the rest to the table request; the pin card and the map controls sit just above the request half.

## 6. Depth & Elevation

| Token | Value | Role |
|---|---|---|
| `--shadow-1` | 0 4px 16px rgba(29, 43, 66, .1) | search, round buttons, pin card, floating and location buttons |
| `--shadow-2` | 0 2px 8px rgba(0, 0, 0, .12) | mode card over the map |
| `--shadow-pin` | 0 2px 6px rgba(29, 43, 66, .22) | map pins |
| `--shadow-up` | 0 -2px 16px rgba(29, 43, 66, .1) | sheets fixed over the map |
| `--shadow-seg` | 0 1px 3px rgba(0, 0, 0, .1) | selected segment |

A shadow means "floating over the map". Anything on a white page uses a border instead.

## 7. Do's and Don'ts

Do
- Copy text from the Figma frames word for word; new copy is short, plain and polite (해요체).
- Put a source under every claim about a chef or an ingredient.
- Show who vouches for a place on the place itself: the brand's mark on its pin and its row.
- Give a new brand its own pictogram before it goes on the map; an initial is only the fallback.
- Recommend only from what the diner follows (chefs, kitchens), never from payment.
- Keep tap areas at least 44 px, even when the icon or text is smaller: an invisible `::before` around the control, and in a sideways strip padding that the strip's margins take back, so nothing moves.
- Redraw part of a screen with `keepFocus(root, paint)` so a tap or a key press never drops focus to the page; give a new screen an `h1` (`.sr-only` when Figma shows none), which takes focus when the screen opens.
- Name icon buttons (`aria-label`) and say what is picked with `aria-pressed`; put `aria-live` only on the one line that reports a change (the picked count, the reply status), never on a whole screen.
- Keep KO and EN strings together in `public/js/i18n.js`.

Don't
- Pill shapes, or corners above 8 px on boxes.
- Gradients, emoji, decorative icons, or a second accent color.
- Notes about the design process on screen; they belong in this file, the README or code comments.
- Middle dots or long dashes in copy.
- Lines drawn between brands and places; they cross into a net. Matching marks carry the link.
- Star ratings or review counts. Interviewees said delivery app ratings are inflated (INF-03, ENT-04).
- Photos or drawn faces of real people, or real names on products or offers that do not exist. A brand shows as its mark, its name and what it is.

## 8. Responsive Behavior

Phones get the app full screen, with safe areas from `env()` on all four sides. From 600 px the phone is drawn in a 393 × 852 frame with the Figma status bar, scaled to the window. From 1100 px the presenter panel sits next to the phone.

Below 393 px a row's second line gives way (ellipsis) before the walk time does. Pulling down never reloads the page (`overscroll-behavior-y: none`), and a swipe past the end of a sideways strip is not taken as "back". With a mouse, the wheel moves the sideways strips (brand cards, conditions, options), whose scrollbars are hidden. iOS gets 16 px text in the two text fields so it does not zoom in. With reduced motion, sheets and the toast appear in place and only fade, and the map does not animate.

## 9. Agent Prompt Guide

"Build the screen for TrustMyChef with the tokens in `public/css/tmc.css` and the parts in `public/js/ui.js`. Reuse `.btn`, `.opt`, `.bk-card`, `.summary`, `.menu-row`, the stepper and the bottom sheet. No new colors, shadows or radii. Copy Korean from Figma; anything new is plain 해요체 with an English line in `i18n.js`. Show where each claim comes from."

## Known gaps

- `--ink-4` and `--src` are about 3:1 against white, below the 4.5:1 that WCAG asks of small text. They come from the board and carry walk times and sources, so changing them is a team decision. On screens Figma does not draw (empty states, the Me tab note, the Home booking card, the career count) text uses `--ink-3` instead.
- Brand orange text is 4.38:1 on `--brand-tint` (picked options, the DM note) and 4.14:1 on `--brand-10` (lineage and status chips), just under 4.5:1. The inactive segment label is 2.65:1. All come from the board.
- On short phones (about 670 px of screen or less) the table request half shows one row above its button; the list scrolls. Giving the half more room would cover pins on the map, so what gives way is a team decision.
- Thumbnails of 48 to 112 px load the 480 px photos; a 160 px set would load faster on phones.
- The pictograms were drawn for the prototype, not with the brands; a real service would agree each one with its brand.
