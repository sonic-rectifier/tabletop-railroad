# Design notes

## Goal
A city-builder style sandbox for model railroads, made to share with family by link for free.

## v1 decisions (guesses, open to change)
- One grid square = one 8" HO track section. (O gauge, 12" squares, was dropped in dev on 2026-12-18.)
- Tables: 4×8, 5×9, 6×12 ft. On a portrait phone the table is stood on end.
- Pieces: straight, curve (90° in one square), switch right, switch left, crossing. Scenery: tree, house, station.
- Money: start $400. Train earns $1 per square, stations pay $5 + $2 per house within 2 squares (4 s cooldown per station).
- One steam engine with 4 cars, two-rail HO.
- Save: browser localStorage only (key `ttrr_save`). No sync between devices.
- No manufacturer names or logos.

## How the train works
Each track piece is a list of paths between cell edges (N/E/S/W), rotated by 0–3 quarter turns. The engine is a cursor (cell, entry edge, exit edge, progress). At a cell boundary it looks up the next piece's exit for its entry edge; a switch entered from the trunk follows its current setting, from a branch it trails through to the trunk. No exit = end of track. Cars follow a recorded trail of engine positions. Reverse flips that trail.

## Long-term direction
Design in low-res 2D first, later render the same layout in 3D, and eventually ride the train in 3D.
Zones are only marked in 2D; in the 3D build the game develops them on its own.

## Landscape and zones (dev, 2026-12-14)
Saved per cell alongside `grid`, so a 3D renderer can read the same save:
- `terrain[i]`: `""` open ground, `"mtn"` mountain, `"water"` river, `"road"`, `"rbridge"` road bridge over the river.
- `zones[i]`: `null`, `"res"`, `"biz"` or `"farm"`.
- `seed`: the random seed the landscape came from. `grid[i].p`: what was paid for that piece.
Generation: the river crosses the table the short way (so it doesn't split the table into two thin strips) and meanders.
The road runs the long way along one edge and bridges the river. About one mountain blob per 50 squares.
Rules (guesses, open to change): track crosses the road free, needs a bridge over water (+10 × scale cost) and a rock cut through a mountain (+8 × scale cost).
Nothing can go on the road bridge. Scenery and zones only on open ground. Laying track on a zoned square clears the zone.
Zones are free and have no effect on money yet.

## 3D view (dev, 2026-12-14)
- `dev/view3d.js` renders the same `G` save in Three.js 0.170.0 (from cdn.jsdelivr.net via an import map). Loaded with dynamic `import()` only when the player taps 3D, so 2D stays light.
- It reuses the 2D game's globals (G, train, tap, paintZone, tilePaths, pathPt, trailAt...). Game rules live only in index.html; view3d.js only draws and turns taps into `tap(x, y)`.
- One grid square = 1 unit, grid x -> X, grid y -> Z. Low-poly boxes and cones, Lambert materials, ties and rails as InstancedMesh, one 1024 shadow map, pixel ratio capped at 1.5. Rebuilt on every `save()`.
- Taps under 8 px movement build; drags orbit. With a zone tool, one-finger drag paints instead of orbiting.
- Bridges: deck and piers under track on river squares. Rock cut: mountain squares with track show a flat rock bed instead of the peak.
- Cab view: camera rides the front of the engine (run mode).
- Custom models (Blender .glb, CC0 packs) can replace the box models later with GLTFLoader; not needed yet.

## HO only and sections (dev, 2026-12-18)
Idea: like adding sections to a basement layout as kids. Each player builds sections and they join them together, swapping by turns.
- HO only. Old saves with `scale: "O"` load as HO with grid and pieces unchanged (the grid stays the smaller O size).
- Every layout is a section. Connection points = middle square(s) of each edge: two when the edge length is even, one when odd. 4x8 is 12x6 squares, 5x9 is 13x7, 6x12 is 18x9.
- Joining centers the two edges. It only works if the edge lengths differ by an even number (12 with 6, 13 with 7, not 12 with 9 or 13).
- The seam check looks at every square along the seam, not only the connection points: track that reaches the seam on both sides = lines up, on one side only = doesn't.
- Share code (copy/paste text): `TTRR1;<platform>;<cols>;<rows>;` then 3 characters per square: piece (`.` empty, `s c R L x t h S`), rotation + 4 x switch setting, and a letter `a`-`t` = terrain x 4 + zone. Whitespace is ignored so a wrapped text message still pastes. Money and what was paid are not shared.
- The other section is kept under `<save key>_other` as a share code.
- Not yet: the train can't run across a joined seam; joined layouts aren't one big layout; builder workers (design phase, then little workers build it) are a later idea.
