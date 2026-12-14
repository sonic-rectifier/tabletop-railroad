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
