# DESIGN.md: TrustMyChef

The design rules of this prototype, written in the DESIGN.md format used on getdesign.md (the nine sections of Google Stitch). The source of truth is the Figma page "Final UI revision", section "v9 최종" (file *Service Design Fundamentals*), with its notes "NOTE / 전체 지시서" and "NOTE / 라운드 값". Korean frames are on the left of the section, English copies on the right. The values below are the ones in `public/css/tmc.css`. From the site before v9 only the chef and kitchen pictograms (`js/glyphs.js`) were kept (team, 2026-12-06).

## 1. Visual Theme & Atmosphere

A map first utility for people who pick restaurants by the chef. White surfaces, navy ink and a single warm orange for actions and selection. Trust comes from information (a chef's career line and where that claim comes from), so text carries the screen and decoration stays out: no gradients, no emoji, no illustration.

The chefs and kitchens you follow sit in a row of circles over the map, each with a small drawing of what it is known for (a pot for 백종원, a microphone for 성시경, a wine glass for Restaurant A). A picked one is an orange circle with the drawing in white; the others are grey. Every place it vouches for gets a pin with the same drawing on an orange disc, then the dish (or the kind of place for a chef's own restaurant). Booking starts from the floating 예약하기 button and runs on its own screens.

## 2. Color Palette & Roles

| Token | Value | Role |
|---|---|---|
| `--brand` | #CC4410 | primary buttons, picked circles and pins, pin icons, lineage chip text, the Home booking card |
| `--brand-tint` | #FFF3EC | selected option fill, active nav pill, tiles of places without a photo |
| `--brand-10` | rgba(204, 68, 16, .1) | lineage chip and status chip fill |
| `--ink` | #1D2B42 | titles, body text |
| `--ink-2` | #3A4658 | second line on the pin card |
| `--ink-3` | #5C6A7E | supporting text, labels, secondary links |
| `--ink-5` | #68788E | bottom nav labels |
| `--ink-4` | #8A97A8 | walk time, placeholders, inactive segments, circles not picked |
| `--src` | #8C99A8 | source lines ("출처") on the place page |
| `--line` | #E6E9EE | borders and dividers |
| `--fill` | #F5F6F8 | inputs, secondary button |
| `--seg` | #F1F2F5 | segmented control track, circles not picked |
| `--off` | #E9ECF0 | disabled button |
| `--map` | #F2EFE9 | map background before tiles load |
| `--nav-ico` | #4A5568 | bottom nav icons that are not selected |

One accent only. Text inside the app is navy, never pure black; the presenter panel copies the Figma persona board, which uses black.

## 3. Typography Rules

Noto Sans KR 400, 500 and 700 from Google Fonts, then system-ui, Apple SD Gothic Neo and Malgun Gothic. Korean wraps by word (`word-break: keep-all`).

| Role | Size / line | Weight | Where |
|---|---|---|---|
| Done title | 24 / 38 | 700 | booking done; the place on the Home booking card (24 / 34) |
| Page title | 22 / 32 | 700 | place name, booking status (자리 확인 중) |
| Sheet title | 20 / 30 | 700 | bottom sheets, the Home wordmark (20 / 28) |
| Flow header | 18 / 28 | 700 | booking steps 2 and 3, 셰프 관리 |
| Home section | 17 / 26 | 700 | 내 셰프, 내 셰프가 다녀간 곳, 출신 셰프의 가게 (17 / 20) |
| Section title | 16 / 24 | 700 | sections, card titles |
| Body | 15 / 22 | 400, 500 | rows, menu, names |
| Body small | 14 / 22 | 400 | descriptions, summary rows |
| Caption | 13 / 20 | 500 | chips, options, links |
| Meta | 12 / 18 | 400 | walk time, sources, tile lines (12 / 14 in alumni rows) |
| Circle label | 10 / 12 | 400, 500 | the chef and kitchen circles over the map |
| Map credit | 9 / 12 | 400 | OpenStreetMap |

## 4. Component Stylings

Corner radii are the computed values of "NOTE / 라운드 값": a pill is half its height (search 23, map pin 13, tab segment 16 outside and 13 inside, condition chip 17, small buttons such as 삭제 and 예약 취소 16, 예약하기 button 24, option and location buttons 20). Big buttons 16, medium buttons (길찾기, 가게에 전화) 14, list cards 16, the map's top card 20, big cards (the Home booking card, the pin card) 24, photos 12 (14 at 100 px), bottom sheets 24 on the top corners, booking headers 24 on the bottom corners, the nav pill 12.

- **Primary button** `.btn.btn-1`: 56 px high, full width, brand fill, white 15 / 24 at 500. Secondary `.btn-2` uses `--fill`. Outline `.btn-line` is 48 px with a 1 px `--line` border.
- **Floating button** `.fab` (예약하기): 48 px pill, brand, `--shadow-1`, over the map; a pressed pin's card takes its place.
- **Options** `.opt`: 40 px pill (34 px small), 1 px `--line`; selected is a 1.5 px brand border on `--brand-tint` with brand text.
- **Cards**: white, 16 px padding. On a white page they get a 1 px `--line` border (`.summary`, `.ans`, `.entry`); over the map they get `--shadow-1` instead (`.place-card`).
- **Thumbnails**: 48 px in rows, 56 px in answer cards, 64 px in alumni rows, 112 × 64 in the pin card, 100 px on the Home booking card. A place without a photo shows its kitchen's drawing (alumni rows) or its food's drawing in `--brand` on `--brand-tint`.
- **Circle row** `.av-row` (map screen): 40 px circles, 60 apart for chefs and 68 for kitchens. Picked: orange disc with a white ring and a 46 px orange outer ring, drawing in white. Not picked: `--seg` disc, drawing in `--ink-4`. "셰프 추가" ends the row.
- **Pin** `.pin`: 26 px pill with a 1.5 px brand border, the pointer below and to the left of centre. Leading: the recommender's drawing on an 18 px orange disc; two recommenders overlap by 6 px, the first in front with a 1.5 px white ring; a third or more adds "+1". Pressed: orange with white text and the drawing turned orange on white (video pins grow to 30 px). Picked while booking: a white disc with an orange check in place of the drawing. Waiting for an answer 55%, no table 30%.
- **Pin card** `.place-card`: photo, the place, who recommended it ("백종원, 성시경 영상 속 닭칼국수" or "A 레스토랑 출신 셰프"), walk; it opens the place page.
- **Who recommended it**: one chef "백종원 영상 속 닭칼국수", two "백종원, 성시경 영상 속 닭칼국수", three or more "백종원 외 2명 영상 속 닭칼국수", the same on every card and list (`videoSub`).
- **Home booking card** `.bk-hero`: orange, 예약됨, the place, "오후 7:00까지 도착, 2명", the photo on the right, 길찾기 and 가게에 전화 on white at 18%.
- **내 셰프** `.mychef`: 48 px orange circles 72 apart with the drawing in white, the name under each; 편집 opens 셰프 관리.
- **Video card** `.vcard`: 168 × 96 still with a 15% scrim and a play mark, the place, who recommended it; the row runs past the screen edge under a white fade.
- **Alumni row** `.lrow`: 64 px photo or tile, the place and its walk, "윤 셰프, A 레스토랑에서 4년, 파스타 파트 출신", and a short source line ("출처  경상일보 기사").
- **Pictograms** `js/glyphs.js`: drawn for this prototype on a 24 unit grid, filled shapes with strokes of about 2 units; cut-outs take the circle's own color (`--g-bg`) so they read as holes. Each one names a brand or a food; none is decoration. Real people get an object they are known for, never a face: 백종원 a pot, 성시경 a microphone, 정호영 a rice ball, 안성재 a cloche, 최현석 a salt shaker, 이연복 a wok over a flame, 또간집 a house inside a turning arrow. Kitchens get their food or trade: A a wine glass, B a spoon and chopsticks, C a graduation cap, D a slice of pizza, E a bed, F a loaf. A restaurant's own chef shows the initial (송), as Figma draws it.
- **Chips** (`.lineage-chip`, `.status-chip`, `.time-chip`): 24 px pills.
- **Circles**: avatars (48, 44 and 40 px), play button, location dot, radio buttons and check circles.
- **Bottom sheet**: 24 px top corners, 40 × 4 grabber, black scrim at 35%. A sheet opened over a screen (`openSheet`) is a dialog: its title names it, it takes focus when it opens, the grabber, the scrim and Escape close it, the screen behind it is inert, and focus goes back to the control that opened it.
- **Booking**: 1 조건 (sheet over the dimmed map), 2 and 3 고르기 (header with the conditions as chips, the nearby list with check circles), 4 답 오는 중 and 5 하나 고르기 (header with 요청 취소, answer cards), 6 확정, and 7 모두 안 됨 (nearby places not asked yet, two picked, "2곳에 다시 물어보기").
- **States**: at rest nothing differs from Figma. A pressed control dims to 72%, a pressed row or card fills with `--fill`; with a mouse, options, chips and outline buttons darken their border to `--ink-4`. Keyboard focus is a 2 px `--brand` ring, drawn inside the control within sideways strips and lists so it is not cut off. Text fields on screens Figma does not draw show focus like `.fld input`: a `--brand` edge on white.
- **Toast**: navy at 94%, 12 px corners, white 14 / 20.
- **Source line**: "출처" in 500, then plain text, 12 px `--src`, directly under the claim it backs (career lines).

## 5. Layout Principles

Frame 393 × 852. 16 px side gutter everywhere. 28 px between sections (32 on Home), 12 px from a section title to its content. Bottom nav is 72 px plus the safe area, four tabs. The main action sits in a fixed bottom bar with 20 px padding. List rows have 8 px vertical padding and a divider that starts at 84 px. On the map screen the search bar, the view switch and the top card with the circle row sit over the map; the 예약하기 button and the location button sit 16 px above the nav, and a pressed pin's card replaces the button 12 px above the nav.

## 6. Depth & Elevation

| Token | Value | Role |
|---|---|---|
| `--shadow-1` | 0 4px 16px rgba(29, 43, 66, .1) | search, round buttons, pin card, 예약하기, booking headers |
| `--shadow-2` | 0 2px 8px rgba(0, 0, 0, .12) | top card over the map |
| `--shadow-pin` | 0 2px 6px rgba(29, 43, 66, .22) | map pins |
| `--shadow-up` | 0 -2px 16px rgba(29, 43, 66, .1) | sheets fixed over the map |
| `--shadow-seg` | 0 1px 3px rgba(0, 0, 0, .1) | selected segment |

A shadow means "floating over the map". Anything on a white page uses a border instead.

## 7. Do's and Don'ts

Do
- Follow the v9 frames as drawn and copy their text word for word; do not add screens or copy Figma does not have. New copy elsewhere is short, plain and polite (해요체).
- Put a source under every claim about a chef or an ingredient.
- Show who recommended a place on the place itself: the drawing on its pin and the "OO 영상 속 메뉴" line.
- Give a new chef or kitchen its own pictogram before it goes on the map; an initial is only the fallback.
- Recommend only from what the diner follows (chefs, kitchens), never from payment.
- Keep tap areas at least 44 px, even when the icon or text is smaller: an invisible `::before` around the control, and in a sideways strip padding that the strip's margins take back, so nothing moves.
- Redraw part of a screen with `keepFocus(root, paint)` so a tap or a key press never drops focus to the page; give a new screen an `h1` (`.sr-only` when Figma shows none), which takes focus when the screen opens.
- Name icon buttons (`aria-label`) and say what is picked with `aria-pressed`; put `aria-live` only on the one line that reports a change (the picked count, the reply status), never on a whole screen.
- Keep KO and EN strings together in `public/js/i18n.js`.

Don't
- Corner values other than those of "NOTE / 라운드 값".
- Gradients, emoji, decorative icons, or a second accent color.
- Notes about the design process on screen; they belong in this file, the README or code comments.
- Middle dots or long dashes in copy.
- Lines drawn between chefs and places; they cross into a net. The drawing on the pin carries the link.
- Star ratings or review counts. Interviewees said delivery app ratings are inflated (INF-03, ENT-04).
- Photos or drawn faces of real people, or real names on products or offers that do not exist.

## 8. Responsive Behavior

Phones get the app full screen, with safe areas from `env()` on all four sides. From 600 px the phone is drawn in a 393 × 852 frame with the Figma status bar, scaled to the window. From 1100 px the presenter panel sits next to the phone.

Below 393 px a row's second line gives way (ellipsis) before the walk time does. Pulling down never reloads the page (`overscroll-behavior-y: none`), and a swipe past the end of a sideways strip is not taken as "back". With a mouse, the wheel moves the sideways strips (chef circles, conditions, options), whose scrollbars are hidden. iOS gets 16 px text in the two text fields so it does not zoom in. With reduced motion, sheets and the toast appear in place and only fade, and the map does not animate.

## 9. Agent Prompt Guide

"Build the screen for TrustMyChef from the Figma v9 frames with the tokens in `public/css/tmc.css` and the parts in `public/js/ui.js`. Reuse `.btn`, `.opt`, `.summary`, `.menu-row`, `.lrow`, the stepper and the bottom sheet. No new colors or shadows; corners from the v9 radius note. Copy Korean from Figma; anything new is plain 해요체 with an English line in `i18n.js`. Show where each claim comes from."

## Known gaps

- `--ink-4` and `--src` are about 3:1 against white, below the 4.5:1 that WCAG asks of small text. They come from the board and carry walk times and sources, so changing them is a team decision. On screens Figma does not draw (empty states, the Me tab note, the career count) text uses `--ink-3` instead.
- Brand orange text is 4.38:1 on `--brand-tint` (picked options, the DM note) and 4.14:1 on `--brand-10` (lineage and status chips), just under 4.5:1. The inactive segment label is 2.65:1. All come from the board.
- Figma differs from itself in a few places, and the site takes one side: the alumni tiles of Restaurant A show a cloche in 1261:63 while the note says the kitchen's icon, so the site uses A's wine glass; the kitchen row in 1258:538 leaves out Bakery F, which the site shows because it is followed and Home lists it; step 2 lists 닭칼국수 under 백종원 only while the rule names both chefs, so the site follows the rule.
- English names on Home are long ("Hwanggung Jjajang"); Figma shortens them ("Hwanggung"), the site cuts them with an ellipsis.
- Thumbnails of 48 to 112 px load the 480 px photos; a 160 px set would load faster on phones.
- The pictograms were drawn for the prototype, not with the brands; a real service would agree each one with its brand.
