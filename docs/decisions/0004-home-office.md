# 0004 · Share one live office between Home and /office

**Accepted · December 2026 · [Issue #30](https://github.com/AlecBytes/portfolio/issues/30)**

Supersedes the homepage placement in [ADR 0002](0002-wizard-poster.md). The wizard's poster and fallback now apply on About.

## Context

The homepage hero shows Alec's animated home office. Visitors can expand it in place or open a shareable `/office` URL. The scene came from a separate ChatGPT Site built on Three.js 0.180.0, while the portfolio's other models use React Three Fiber with Three.js 0.162. A second renderer or a reload on expand would be slow and would lose the scene's state.

## Decision

- **Routing** — The [(home) route group](../../src/app/%28home%29) holds Home, the standalone `/office` page and an `@overlay` slot. The slot intercepts client navigation to `/office` and renders above the mounted homepage. Direct visits and refreshes get the standalone page.
- **One renderer** — [OfficeProvider](../../src/components/office/OfficeProvider.jsx) sits in the group layout and owns one [engine](../../src/components/office/scene/engine.js). Its canvas element moves between the hero, the overlay and the standalone page. Leaving the group disposes it.
- **Imperative scene** — [room.js](../../src/components/office/scene/room.js) keeps the original drawing code. Only its imports, asset URLs, sizing, input and cleanup were adapted.
- **Input** — The first version ignored the pointer in the hero. Alec then asked for an interactive homepage. Objects now work in both places, while touch gestures and the wheel over the hero stay with the page. Zoom and touch rotation remain in the expanded view.
- **Isolated runtime** — The `three-office` npm alias pins Three.js 0.180.0. Only the office and the [homepage graph](0006-home-graph-3d.md) import it.

## Rationale

A slot in the root layout would stay open after navigation to an unrelated page unless a catch-all route cleared it. The group layout unmounts instead. Moving the canvas keeps the WebGL context, clock and pause state. A React Three Fiber rewrite or a global Three.js upgrade would risk every other model.

## Consequences

- Next.js matches this interception from any page because the slot is at the root path. `(home)/default.js` puts Home under the overlay in that case. Without it the navigation would be a 404.
- `@overlay/page.js` and `@overlay/default.js` must keep returning null. They clear the slot on navigation to Home and on hard loads.
- Visitors who move between the office and a page with another model download two Three.js versions. The browser console logs a "Multiple instances of Three.js" warning. It is expected.
- The poster must match the scene's opening frame. [ADR 0008](0008-office-stills.md) replaces the single poster with a still for the visitor's hour.
