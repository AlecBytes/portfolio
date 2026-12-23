# 0006 · Use a 3D graph with depth-first search on Home

**Proposed · December 2026 · [Issue #31](https://github.com/AlecBytes/portfolio/issues/31)**

An alternative to the backdrop in [ADR 0005](0005-home-backdrop.md). It keeps that record's palette and office pages. If Alec chooses it, mark this record Accepted and the backdrop part of 0005 Superseded.

## Context

Alec asked to compare the perspective grid with a version that drops it. The graph should be fully 3D, run an algorithm such as depth-first search in a loop, and be more present behind the page text.

## Decision

- **Scene** — One WebGL renderer draws lit spheres and tubes with fog and a perspective camera. It imports `three-office`, which the office already downloads. The office keeps its own renderer.
- **Search** — Depth-first search visits every vertex. Bright green marks the current path, dim green marks finished vertices and lavender marks the rest. The pulse goes back along each edge when it runs out of new vertices. Another search then starts elsewhere.
- **Graph** — [graph.js](../../src/components/home/backdrop/graph.js) generates vertices from a fixed seed, so every visit shows the same graph. Wide and single-column layouts have different sizes.
- **Still** — A server-rendered SVG projects the same graph with the same camera and search state. The live scene fades in over it.
- **Text** — The graph runs behind the copy. A light shade, a dark halo around the letters and patches behind the smallest lines keep it readable.

## Rationale

Sharing one renderer with the office would tie two canvases with different sizes, positions and failure modes together. Instanced meshes keep the second one to three draw calls. The search is visible as motion, so its state colors explain the algorithm without labels.

## Consequences

- Home runs two WebGL contexts. Leaving Home releases both.
- Without WebGL 2 the backdrop is the still, unlike the 2D canvas in 0005.
- The still has flat colors and no glow, so the change to the live scene is a fade and not an exact match.
- Changing the colors, vertex count or shade can break text contrast. Measure it with the search running behind the copy.
