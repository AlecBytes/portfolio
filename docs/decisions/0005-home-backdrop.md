# 0005 · Give Home its own palette and a 2D canvas backdrop

**Accepted · December 2026 · [Issue #31](https://github.com/AlecBytes/portfolio/issues/31)**

Builds on [ADR 0004](0004-home-office.md). [ADR 0006](0006-home-graph-3d.md) supersedes the backdrop, shared geometry, routes and plain office pages. The palette still applies.

## Context

Alec chose a purple-and-green engineering look for Home: a floor grid that recedes to a horizon, a floating graph and a green pulse that follows a shortest path. The forest, fireflies and yellow accent stay on the other pages. The hero already runs one WebGL renderer for the office.

## Decision

- **Palette** — The [(home) layout](../../src/app/%28home%29/layout.js) adds `graph-theme`. [globals.css](../../src/app/globals.css) then overrides the color tokens on `:root`, which also reaches the sound button outside that layout. A `primary` token colors solid buttons. It equals `accent` everywhere else.
- **Office pages** — The overlay and `/office` share the palette over a plain gradient, so expanding from Home feels continuous. They have no graph or grid.
- **Backdrop** — One 2D canvas draws the graph and grid behind the hero. A server-rendered SVG shows the same first frame.
- **Shared geometry** — Both read [graph.js](../../src/components/home/backdrop/graph.js), which stores positions as fractions of the backdrop. There is one composition for two columns and one for a single column.
- **Routes** — Dijkstra's algorithm picks each route. Edge weights are lengths measured at rest, so drift, parallax and resizing never change or detach a route.

## Rationale

The scene is a few dozen lines and dots. Canvas 2D draws it without a second WebGL context or another Three.js scene, and keeps it independent of office failures. The SVG makes the design visible before JavaScript runs and when it cannot.

## Consequences

- A change to colors, sizes or opacity must be made in both the still and the renderer, or the scene will jump when it goes live.
- The palette depends on the CSS `:has()` selector. Browsers without it show Home in the site's yellow accent.
- Pages in the `(home)` group get this palette automatically. Put pages with the forest theme elsewhere.
