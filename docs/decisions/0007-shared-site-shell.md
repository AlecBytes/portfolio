# 0007 · Share Home's header and graph with every page

**Accepted · December 2026**

Extends the graph in [ADR 0006](0006-home-graph-3d.md) and the live office in [ADR 0004](0004-home-office.md) to the rest of the site.

## Context

Alec asked for About to use Home's background and header, so that moving between the two feels like one site. The spinning hat was to go and every other section to stay. About used the forest, fireflies and a home button, and opening it replaced the whole page. After About, Alec asked for the same on Projects, Résumé and Contact. Their book and staff models went like the hat. The project detail pages came along because visitors reach them from Projects. Chatbot was the last to move, later in December 2026.

## Decision

- **Routes** — Every page except `/office` sits in a nested `(site)` group inside `(home)`. Its layout renders [SiteShell](../../src/components/home/SiteShell.jsx), which holds the header, main region and footer. `/office` stays outside because it has its own controls.
- **One graph** — [BackdropProvider](../../src/components/home/backdrop/BackdropProvider.jsx) owns the canvas and renderer for the whole `(home)` group. A `Backdrop` takes the canvas over when it mounts. The search continues, and the camera eases from the old framing with the move made for the expanded office.
- **Fixed on inner pages** — Home's graph belongs to the hero and scrolls with it. The `(pages)` layout renders one `isFull` graph, fixed to the window because the pages are long. It stays mounted between them.
- **Arrival** — The new page fades in only after a move between pages. A first load shows it at once.

## Rationale

A renderer per page would restart the search and compile its shaders again on every move. Sharing the canvas follows the pattern that already works for the office.

## Consequences

- The office stays in memory while a visitor reads another page, but does not draw. A direct visit to an inner page never downloads it.
- The graph never stops by itself, so SiteShell keeps one Pause button beside the sound button on every page. It stops the office too.
- Every page in `(home)` needs a matching page in the `@overlay` slot. Without one, Next.js keeps the previous overlay on screen after client navigation. Do not use a catch-all there, because it would match unknown URLs and replace the 404 page.
- No page uses the forest any more, and the fireflies are gone. To add a page, put it in `(site)/(pages)` and add its overlay page. The 404 page cannot sit there, so [NotFoundPage](../../src/components/NotFoundPage.jsx) adds the same layouts itself. Links from it load the graph again.
