# Changelog

Release = root `index.html`. Dev = `dev/index.html`. See `RELEASING.md`.

## Dev (unreleased)
- Random landscape at game start (menu step 3, or pick Flat table): a river, a road along one edge with a road bridge, and mountains. Seeded, seed saved with the layout.
- Track can cross the road free, bridge the river (+$10 HO / +$20 O) or cut through a mountain (+$8 / +$16). Houses, trees and stations only on open ground.
- Zone tools: Residential, Business, Farming, Unzone. Free, tap or drag to paint. Marking only for now.
- Remove refunds half of what was actually paid (including bridge or cut). Older dev saves load as a flat table.
- Dev build at `/dev/` with its own save key (`ttrr_dev_save`) and a red DEV tag.

## v1 — 2026-12-14
- First playable version: table and scale picker, track building, scenery, running train with switches, reverse and speed, money system, autosave.
