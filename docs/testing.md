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
| Home office loading | Verify the poster during loading, then the live scene without a jump. Disable WebGL, then block a texture in `/office/`. The still remains, Pause disappears and the keyboard list still opens links and stories. Home requests no `.glb`, audio or Site files. |
| Home office routing | Expand, then leave by Close, Escape and Back. Each returns in one step with the same scroll position, pause state and focus on Expand. Forward reopens it. Refresh gives the standalone page. Repeat the cycle and confirm one canvas. Follow a link out of the overlay and return. |
| Home office input | Test drag, wheel, pinch, double tap, arrow keys, plus, minus and 0. Open a story, then press Escape twice. Play the violin with site music on. Only one track plays, and closing stops the violin. |
| Graduation wizard | On About, verify the poster, then the live model. Disable WebGL or block the model and environment separately. The still remains visible, the page still works and touch scrolling passes over it. |
| Reduced motion and audio | Test the OS preference, CSS effects and still canvas. Verify initial silence with clean storage, opt-in, pause, reload and cross-tab opt-out. |
| ROMnomicon | Open `/romnomicon-demo`, retain the portfolio host and interact with simulated data. Check nested assets. |
| Aligner | Open `/Aligner-Tray-Tracker/demo`. Verify the interactive app, JS and WASM responses, worker scope and cross-origin isolation. An HTML response alone is insufficient. |
| Chatbot | Load `/chatbot/chat` and confirm arrival at `/chatbot` with a notice and no legacy chat requests. |
| Contact | Check labels, focus and layout. **Do not submit without explicit approval**, including on localhost or previews. |

Separate local Vercel script availability and third-party CDN failures from application issues. Record the environment, widths, affected URLs, errors and anything still unverified. See [integration mappings](integrations.md) for expected requests.
