# Changelog

Release = root `index.html`. Dev = `dev/index.html`. See `RELEASING.md`.

## Dev (unreleased)
- HO scale only. O gauge is gone from the menu. An old O layout still loads: same squares and pieces, now drawn and priced as HO (a one-time message says so). Board sizes unchanged.
- Sections: every layout is a section. Yellow marks on the table edge are the connection points (middle square or two of each edge).
- 🧩 Join screen: copy or send your section's share code (plain text, works by text message), paste a friend's, and put theirs left, right, above or below yours (Turn rotates it). Green dot = track lines up across the seam, red X = track ends at the seam.
- Make a 2nd section (test alone: keeps this one in the "theirs" slot, starts a blank one) and Work on theirs (swap which one you build on).

## v4 — 2026-12-14
- Starting a new layout while one is saved now asks first, since it deletes the saved one. (Menu by itself never deleted it: Continue saved layout brings it back.)

## v3 — 2026-12-14
- Fix: the train stays parked in Build mode, but is removed when a track piece under the engine or any car is removed, rotated or replaced. Before, deleting its track left a floating train.

## v2 — 2026-12-14
- 3D view: tap the 3D button in the top bar. Same layout and save as 2D; build, run and throw switches in 3D. Drag to turn, pinch or scroll to zoom, two fingers to pan. Cab button rides along in the engine. Three.js loads only when 3D is first opened; the choice is remembered.
- Random landscape at game start (menu step 3, or pick Flat table): a river, a road along one edge with a road bridge, and mountains. Seeded, seed saved with the layout.
- Track can cross the road free, bridge the river (+$10 HO / +$20 O) or cut through a mountain (+$8 / +$16). Houses, trees and stations only on open ground.
- Zone tools: Residential, Business, Farming, Unzone. Free, tap or drag to paint. Marking only for now.
- Remove refunds half of what was actually paid (including bridge or cut). Older dev saves load as a flat table.
- Dev build at `/dev/` with its own save key (`ttrr_dev_save`) and a red DEV tag.

## v1 — 2026-12-14
- First playable version: table and scale picker, track building, scenery, running train with switches, reverse and speed, money system, autosave.
