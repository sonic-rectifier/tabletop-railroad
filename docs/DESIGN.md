# Design notes

## Goal
A city-builder style sandbox for model railroads, made to share with family by link for free.

## v1 decisions (guesses, open to change)
- One grid square = one track section: 12" in O gauge, 8" in HO. Real O curves are far wider; this is simplified so HO fits about twice the track on the same table.
- Tables: 4×8, 5×9, 6×12 ft. On a portrait phone the table is stood on end.
- Pieces: straight, curve (90° in one square), switch right, switch left, crossing. Scenery: tree, house, station.
- Money: start $600 (O) / $400 (HO); O pieces cost double. Train earns $1 per square, stations pay $5 + $2 per house within 2 squares (4 s cooldown per station).
- One steam engine with 4 cars. O drawn with a center third rail, HO with two rails.
- Save: browser localStorage only (key `ttrr_save`). No sync between devices.
- Branding: "O gauge" only, no manufacturer names or logos.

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
