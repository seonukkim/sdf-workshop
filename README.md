# TrustMyChef prototype

**Live:** https://sdf.seonukkim.com  
**Repo:** https://github.com/seonukkim/sdf-workshop  
SDF26F Team B, Service Design Fundamentals, UNIST

The final prototype, built from the Figma page **Persona × UI | 11/24** (file *Service Design Fundamentals*). Seonhyeok follows chefs and the kitchens they trained in; Chef Song runs a twelve-seat bistro and gets table requests in DM. The app does three things from the Figma board: a map of places and dishes from chefs' videos, chef backgrounds with their sources ("From Restaurant A"), and asking several places for a table at once. On top of the board, owners can write a few lines of their own career and see which places from the same kitchen are already listed.

**The map screen shows the idea in one look (team, 2026-12-01).** The upper half is the brand map: pick a brand (a chef such as 백종원, or a kitchen such as Restaurant A or Bakery F, which stands in for a famous bakery brand) and every place tied to it carries the brand's mark on its pin and its row (a small drawing of what the brand is known for: a pot for 백종원, a microphone for 성시경, a loaf for Bakery F), the same mark as on the brand's card, with two marks when two brands vouch for one place. No lines are drawn. The lower half is "한 번에 자리 묻기": the same places with the booking conditions, pick up to three and ask them at once. The board's booking steps 1 to 3 moved onto this screen; the answers and the booked screen are the board's. Meal kits, tried on the same day, were taken out so the service stays on two things: recommendation through brands and booking.

## Screens

| Path | Screen | Figma frame (KO / EN) |
|---|---|---|
| `/` | Map screen. Upper half: Videos tab, Trained at tab, pin card, now with brand cards (mark, name, who the brand is) and the same marks on pins. Lower half: the booking conditions and picking up to three places (board steps 1 to 3) | 837:96, 837:220, 837:346, 837:520, 837:616, 837:728, 837:888, 837:929, 837:1021 / 840:94 to 840:1028 |
| `/place/:id` | Place page (video place or chef place) | 837:464, 837:843 / 840:471, 840:850 |
| `/book` | Opens the map screen with the conditions sheet (1) over it; `/book/choose` opens the map screen | 837:888 / 840:895 |
| `/book/wait` | 4 replies coming in, 5 pick one | 837:1123, 837:1185 / 840:1130, 840:1192 |
| `/book/done` | 6 booked | 837:1246 / 840:1253 |
| `/owner` | Owner gets the request in DM | 837:1736 / 840:1742 |
| `/owner/profile` | Owner writes his career, sees the guest view and the other places from the same kitchen | not on the board |
| `/origin/:id` | Opens the map with one kitchen's places pinned (for example `/origin/a`). The "From Restaurant A" chip, the Me tab and search lead here; the list button on the map shows the same places with each chef's career and source | not on the board |
| `/home`, `/bookings`, `/me`, `/search` | Tabs and search | not on the board |

Screens that are not on the board reuse the board's parts (rows, chips, sheets, buttons, the 88 px answer card) and its colours and type (Noto Sans KR, `#CC4410`, `#1D2B42`).

Corners are smaller than on the board: 4, 6 and 8 px, with no pill shapes. The team asked for this on 2026-11-29 because the very round boxes looked generated. Avatars and round icons (play, location, radio) stay circles.

[`DESIGN.md`](DESIGN.md) writes down the colors, type, parts, spacing and do's and don'ts in the DESIGN.md format from getdesign.md, for anyone (or any coding agent) adding a screen.

**Wide screens (1100 px and up)** show the phone next to the persona board. Each scene from "TrustMyChef에서는" has numbered buttons that move the phone to that screen, so the whole Persona × UI story can be shown without slides. Between 600 and 1099 px the phone is shown alone in a frame. Phones get the app full screen.

**Language:** Korean when the device language is Korean, English otherwise. The choice on the Me tab (or in the presenter view) is remembered on that device; `?lang=ko` or `?lang=en` applies to one page.

## What is real and what is an example

- **Real:** the six Guyeong-ri restaurants (names, addresses, coordinates, photos from the HeXA Ulsan Info catalog) and the map (OpenStreetMap tiles, zoom 17, the same view as the Figma frames).
- **Examples:** which chef's video a place appeared in and the timestamps, menus and prices, every Restaurant A, B and C place and both Bakery F places, the owner replies and their timing, DMs and AI calls. Nothing is sent to a restaurant and nothing is paid. The Me tab says this in the app.

## Files

```
public/
  index.html          app shell, phone frame, presenter panel
  css/tmc.css         all styles, values from the Figma frames (corners smaller, see above)
  js/main.js          routes and layout
  js/boot-guard.js    reloads once if a page opened mid-deploy got old and new files mixed and could not start
  js/store.js         state, saved choices, data lookups
  js/i18n.js          KO and EN copy
  js/personas.js      persona boards, word for word from Figma
  js/map.js           Leaflet map with the Figma pins (falls back to the Figma map picture offline)
  js/ui.js            shared parts: nav bar, rows, chef card, sheets
  js/glyphs.js        brand and food pictograms, drawn for the prototype (no faces of real people)
  js/panel.js         presenter panel
  js/screens/         explore, place, book, tabs, owner
  data/tmc.json       places, chefs, kitchens, menus, scripted replies
  img/ui/             icons exported from Figma
  img/p/, img/store/, img/persona/
  results/            workshop results dashboard (needs the results key)
src/worker.js         /api/responses: the workshop answers (D1), read and deleted with the results key
migrations/           D1 schema
```

## Workshop version

The co-design workshop prototype (Instant Booking, quick survey on phones, big screen mode) is tagged `workshop-v1`. Its answers stay in D1 and can still be read at `/results/` with the results key. The survey itself is closed: the API turns away new answers (410) unless `"vars": { "SURVEY_OPEN": "1" }` is added to `wrangler.jsonc` for a new round. A copy of that version, the exported answers and the analysis are kept outside this public repo in the course folder (`workshop_results/`).

## Deploy

Pushes to `main` are deployed by Cloudflare Workers Builds (project `trustmychef-sdf`, deploy command `npx -y wrangler@4 deploy`). By hand:

```bash
npx wrangler@4 deploy
```

Local preview: `npx wrangler@4 dev` (needs `.dev.vars` with `RESULTS_KEY=...` for the results page). Any static server that serves `public/` and falls back to `index.html` for unknown paths also works for the app itself.

Credits: map data © OpenStreetMap contributors. Font Noto Sans KR (OFL). Persona photos and the bistro photo come from the team's Figma file.
