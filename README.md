# TrustMyChef prototype

**Live:** https://sdf.seonukkim.com  
**Repo:** https://github.com/seonukkim/sdf-workshop  
SDF26F Team B, Service Design Fundamentals, UNIST

The final prototype, built from the Figma page **Final UI revision**, section **v9 최종** (file *Service Design Fundamentals*), which the team made from the board **Persona × UI | 11/24**. Seonhyeok follows chefs and the kitchens they trained in; Chef Song runs a twelve-seat bistro and gets table requests in DM. The app does three things from the Figma board: a map of places and dishes from chefs' videos, chef backgrounds with their sources ("From Restaurant A"), and asking several places for a table at once. On top of the board, owners can write a few lines of their own career and see which places from the same kitchen are already listed.

**v9 (team, 2026-12-06).** The site follows the v9 frames; from the version before it keeps only the chef and kitchen drawings. The chefs and kitchens you follow sit in a row of circles over the map (a pot for 백종원, a microphone for 성시경, a wine glass for Restaurant A, a loaf for Bakery F, which stands in for a famous bakery brand). Every place a picked one vouches for gets a pin with the same drawing, two overlapping when two chefs recommended it. No lines are drawn. The floating 예약하기 button starts booking on its own screens: conditions, pick up to three nearby places, the answers coming in, booked, and the case where nobody has a table. Home shows today's booking, 내 셰프 (편집 opens 셰프 관리), the places from your chefs' videos and the places by chefs from the kitchens you follow. Meal kits stay out: the service is recommendation through chefs and booking.

**Pass (team, 2026-12-08, frames 패스 A to D and 알림).** Following five chefs is free. Adding a sixth opens the pass sheet: ₩3,000 a month for unlimited chefs and updates sent by the chefs themselves, to followers first. Chef Song writes an update for his 86 followers (a photo and a few lines), a follower's lock screen gets the notification, and the update opens full screen with 예약 요청, which starts booking with his bistro already picked. Home lists 송 셰프 in 내 셰프 and his update under 셰프 소식. Owners pay nothing for updates and get no share of the pass. In the prototype nothing is charged (starting the pass says so) and nothing is sent: the pass is a flag in the browser and the update stays on the device.

## Screens

| Path | Screen | Figma frame (KO / EN) |
|---|---|---|
| `/` | Map screen: Videos tab, Trained at tab (empty until a kitchen is picked), collapsed card, pin card | 1258:3, 1258:188, 1258:331, 1258:538, 1258:649, 1258:776 / 1258:1812 to 1258:2496 |
| `/place/:id` | Place page (video place or chef place) | 1258:475, 1344:2, 1258:906 / 1258:2204, 1344:65, 1258:2626 |
| `/book` | 1 conditions | 1258:952 / 1258:2672 |
| `/book/choose` | 2 and 3 pick up to three nearby places | 1258:993, 1258:1085 / 1258:2713, 1258:2805 |
| `/book/wait` | 4 replies coming in, 5 pick one, 7 nobody has a table (other places nearby) | 1258:1187, 1258:1249, 1347:1621 / 1258:2907, 1258:2969, 1347:1757 |
| `/book/done` | 6 booked | 1258:1310 / 1258:3030 |
| `/` with five chefs, 셰프 추가 | 패스 A: the pass sheet over the map (also from 셰프 관리 and the Me tab) | 1435:2 / 1477:300 |
| `/home` | Home with 셰프 소식 (패스 D) | 1464:2 / 1479:175 (before the pass 1261:63 / 1261:241) |
| `/news/:id` | 패스 B: one chef update, full screen, with 예약 요청 | 1461:14 / 1477:2 |
| `/news` | All chef updates (전체 보기 under 셰프 소식) | named in 1464:2, not drawn |
| `/chefs` | 셰프 관리 (from 편집 on Home), with 송 셰프 after the video chefs | 1261:2 / 1261:180 |
| `/owner` | Owner gets the request in DM | 1258:1772 / 1258:3492 |
| `/owner/news` | 패스 C: the owner writes an update for his followers (Me tab, 소식 보내기) | 1436:66 / 1477:32 |
| `/alert` | 패스 알림: the update on a follower's lock screen, after 보내기 | 1464:186 / 1477:59 |
| `/owner/profile` | Owner writes his career, sees the guest view and the other places from the same kitchen | not in v9 |
| `/origin/:id` | Opens the map with one kitchen's places pinned (for example `/origin/a`). The "From Restaurant A" chip, the Me tab, search and 지도에서 보기 on Home lead here | not in v9 |
| `/bookings`, `/me`, `/search` | Tabs and search | not in v9 |

Screens that are not in v9 reuse its parts (rows, chips, sheets, buttons, the 88 px answer card) and its colours and type (Noto Sans KR, `#CC4410`, `#1D2B42`).

Corners follow the computed values in the v9 note "라운드 값": pills are half their height (search 23, pins 13, chips 17, the 예약하기 button 24), buttons 16, cards 16 to 24, photos 12, sheets 24. This replaces the small 4, 6 and 8 px corners used from 2026-11-29 to 2026-12-06.

[`DESIGN.md`](DESIGN.md) writes down the colors, type, parts, spacing and do's and don'ts in the DESIGN.md format from getdesign.md, for anyone (or any coding agent) adding a screen.

**Wide screens (1100 px and up)** show the phone next to the persona board. Each scene from "TrustMyChef에서는" has numbered buttons that move the phone to that screen, so the whole Persona × UI story can be shown without slides. Between 600 and 1099 px the phone is shown alone in a frame. Phones get the app full screen.

**Language:** Korean when the device language is Korean, English otherwise. The choice on the Me tab (or in the presenter view) is remembered on that device; `?lang=ko` or `?lang=en` applies to one page.

## What is real and what is an example

- **Real:** the six Guyeong-ri restaurants (names, addresses, coordinates, photos from the HeXA Ulsan Info catalog) and the map (OpenStreetMap tiles, zoom 17, the same view as the Figma frames).
- **Examples:** which chef's video a place appeared in and the timestamps, menus and prices, every Restaurant A, B and C place and both Bakery F places, the owner replies and their timing, DMs and AI calls, Chef Song's update and his 86 followers, and the pass. Nothing is sent to a restaurant and nothing is paid. The Me tab says this in the app.
- **Lock screen:** the wallpaper is a gradient made for the site and the flashlight and camera marks are drawn for it; the Figma frame uses a phone wallpaper and system symbols. The date is today's date in Korea.

## Files

```
public/
  index.html          app shell, phone frame, presenter panel
  css/tmc.css         all styles, values from the Figma v9 frames and its radius note
  js/main.js          routes and layout
  js/boot-guard.js    reloads once if a page opened mid-deploy got old and new files mixed and could not start
  js/store.js         state, saved choices, data lookups
  js/i18n.js          KO and EN copy
  js/personas.js      persona boards, word for word from Figma
  js/map.js           Leaflet map with the Figma pins (falls back to the Figma map picture offline)
  js/ui.js            shared parts: nav bar, rows, chef card, sheets
  js/glyphs.js        brand and food pictograms, drawn for the prototype (no faces of real people)
  js/panel.js         presenter panel
  js/screens/         explore, place, book, tabs, owner, pass (the pass sheet, chef updates, the lock screen)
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

Credits: map data © OpenStreetMap contributors. Font Noto Sans KR (OFL). Persona photos and the bistro photo (also cropped to the dish for Chef Song's update, from its 1536 px original) come from the team's Figma file.
