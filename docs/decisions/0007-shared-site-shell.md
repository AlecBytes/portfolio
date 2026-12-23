# 0007 · Share Home's header and graph with About

**Accepted · December 2026**

Extends the graph in [ADR 0006](0006-home-graph-3d.md) and the live office in [ADR 0004](0004-home-office.md) to a second page.

## Context

Alec asked for About to use Home's background and header, so that moving between the two feels like one site. The spinning hat was to go and every other section to stay. About used the forest, fireflies and a home button, and opening it replaced the whole page.

## Decision

- **Routes** — Home and About sit in a nested `(site)` group inside `(home)`. Its layout renders [SiteShell](../../src/components/home/SiteShell.jsx), which holds the header, main region and footer. `/office` stays outside `(site)` because it has its own controls.
- **One graph** — [BackdropProvider](../../src/components/home/backdrop/BackdropProvider.jsx) owns the canvas and renderer for the whole `(home)` group. Each page has a `Backdrop` that takes the canvas over when it mounts. The search continues, and the camera eases from the old framing with the move made for the expanded office.
- **Fixed on About** — Home's graph belongs to the hero and scrolls with it. About's `isFull` graph stays fixed to the window, because the page is long.
- **Arrival** — The new page fades in only after a move between the two pages. A first load shows it at once.

## Rationale

A renderer per page would restart the search and compile its shaders again on every move. Sharing the canvas follows the pattern that already works for the office.

## Consequences

- The office stays in memory while a visitor reads About, but does not draw. A direct visit to About never downloads it.
- The graph never stops by itself, so SiteShell keeps one Pause button beside the sound button on both pages. It stops the office too.
- Every page in `(home)` needs a matching page in the `@overlay` slot. Without one, Next.js keeps the previous overlay on screen after client navigation.
- Résumé, Projects and Contact keep the forest and the home button. To bring another page over, move it into `(site)`, add its overlay page and list it in FireFliesBackground.
