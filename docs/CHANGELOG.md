# Changelog

Release = root `index.html`. Dev = `dev/index.html`. See `RELEASING.md`.

## Dev (unreleased)
- Nothing yet.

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
