# Verification checklist

There is no automated test suite in [package.json](../package.json). Run `npm run lint` with zero warnings and `npm run build`. For browser checks, serve the production build with `npm start`. Report failures and skipped checks explicitly.

## Pick the scope

- **Docs only** — check relative links, images and heading fragments, compare generated AGENTS.md blocks byte for byte and inspect the diff for unintended files or sensitive content.
- **Page changes** — open affected routes below 480px and at desktop width. Check console and network errors, keyboard order, visible focus, readable descriptions, accessible controls and horizontal overflow. Verify title, canonical URL and social metadata. Refresh changed README page captures per [presentation](features/presentation.md).
- **Shared layout, dependencies or next.config.mjs** — smoke-test every [local route](product.md), including the chatbot notice, plus both demos and the legacy redirect. Exercise direct loads and navigation.
- **Content** — follow the [consumer list](features/content-and-projects.md), check destinations and PDF accuracy, and compare shared project fields with case study copy.

## Targeted browser checks

| Area | Expected result |
| --- | --- |
| Header | At 320px the navigation links fit on one row. Social links and sound remain reachable. |
| Home office loading | Verify the poster during loading, then the live scene without a jump. Disable WebGL, then block a texture in `/office/`. The still remains and the keyboard list still opens links and stories. Pause disappears from the expanded office but stays on the hero, where it still controls the backdrop. Home requests no `.glb`, audio or Site files. |
| Home office routing | Expand, then leave by Close, Escape and Back. Each returns in one step with the same scroll position, pause state and focus on Expand. Forward reopens it. Refresh gives the standalone page. Repeat the cycle and confirm one canvas. Follow a link out of the overlay and return. |
| Home office input | Test drag, wheel, pinch, double tap, arrow keys, plus, minus and 0. Open a story, then press Escape twice. Play the violin with site music on. Only one track plays, and closing stops the violin. |
| Homepage backdrop | The green route follows drawn edges after repeated clicks, resizes and a switch between one and two columns. Pause stops it with the office. It also stops offscreen, in a hidden tab and under the expanded office. Clicks on copy, controls and the room start nothing. Turn off JavaScript, then make the canvas context fail. The still remains. Check text contrast while a route passes nearby, and that other pages keep the yellow accent and fireflies. |
| Pathfinding | After editing `graph.js`, compare `shortestPath` with a small graph solved by hand. For example, with A–B 4, A–C 1, C–B 2, B–D 1 and C–D 5, the path from A to D is A, C, B, D with length 4. |
| Graduation wizard | On About, verify the poster, then the live model. Disable WebGL or block the model and environment separately. The still remains visible, the page still works and touch scrolling passes over it. |
| Reduced motion and audio | Test the OS preference, CSS effects and still canvas. Verify initial silence with clean storage, opt-in, pause, reload and cross-tab opt-out. |
| ROMnomicon | Open `/romnomicon-demo`, retain the portfolio host and interact with simulated data. Check nested assets. |
| Aligner | Open `/Aligner-Tray-Tracker/demo`. Verify the interactive app, JS and WASM responses, worker scope and cross-origin isolation. An HTML response alone is insufficient. |
| Chatbot | Load `/chatbot/chat` and confirm arrival at `/chatbot` with a notice and no legacy chat requests. |
| Contact | Check labels, focus and layout. **Do not submit without explicit approval**, including on localhost or previews. |

Separate local Vercel script availability and third-party CDN failures from application issues. Record the environment, widths, affected URLs, errors and anything still unverified. See [integration mappings](integrations.md) for expected requests.
