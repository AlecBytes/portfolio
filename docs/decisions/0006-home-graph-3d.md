# 0006 · Use a 3D graph with depth-first search on Home

**Accepted · December 2026 · [Issue #31](https://github.com/AlecBytes/portfolio/issues/31)**

Supersedes the backdrop in [ADR 0005](0005-home-backdrop.md) and keeps its palette.

## Context

Alec asked to compare the perspective grid with a version that drops it. The graph should be fully 3D, run an algorithm such as depth-first search in a loop, and be more present behind the page text. After choosing this version, Alec asked for the graph to stay while the office expands and the rest of the page floats away.

## Decision

- **Scene** — One WebGL renderer draws lit spheres and tubes with fog and a perspective camera. It imports `three-office`, which the office already downloads. The office keeps its own renderer.
- **Search** — Depth-first search visits every vertex. Bright green marks the current path, dim green marks finished vertices and lavender marks the rest. The pulse goes back along each edge when it runs out of new vertices. Another search then starts elsewhere.
- **Graph** — [graph.js](../../src/components/home/backdrop/graph.js) generates vertices from a fixed seed, so every visit shows the same graph. Wide and single-column layouts have different sizes.
- **Still** — A server-rendered SVG projects the same graph with the same camera and search state. The live scene fades in over it.
- **Text** — The graph runs behind the copy. A light shade, a dark halo around the letters and patches behind the smallest lines keep it readable.
- **Expanding** — The office overlay is a transparent modal dialog above the live homepage. CSS moves and fades the page's other parts while the overlay is in the document. OfficeProvider animates the room from its place in one stage to its place in the other. The graph's canvas fills the window at once and its camera eases from the old framing.
- **Closing** — The closing move plays in the hero after the overlay has gone, so Close, Escape and Back behave the same and navigation never waits. The graph keeps filling the window until the move ends.
- **Direct `/office`** — The standalone page renders the same backdrop, without the opening move.

## Rationale

Sharing one renderer with the office would tie two canvases with different sizes, positions and failure modes together. Instanced meshes keep the second one to three draw calls. The search is visible as motion, so its state colors explain the algorithm without labels.

## Consequences

- Home and `/office` run two WebGL contexts, and both scenes draw while the office is expanded. Leaving releases both.
- The page behind the overlay is visible. Anything added to Home must join the float-away rules in globals.css, or it will stay on screen behind the room.
- `TRANSITION_MS` and the times in globals.css must match.
- Without WebGL 2 the backdrop is the still, unlike the 2D canvas in 0005.
- The still has flat colors and no glow, so the change to the live scene is a fade and not an exact match.
- Changing the colors, vertex count or shade can break text contrast. Measure it with the search running behind the copy.
