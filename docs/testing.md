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
| Home office loading | Verify the poster during loading, then the live scene without a jump. Disable WebGL, then block a picture from `public/office/small`. The still remains and the keyboard list still opens links and stories. Pause disappears from the expanded office but stays on the hero, where it still controls the backdrop. Home requests no `.glb`, audio or Site files. |
| Home office routing | Expand, then leave by Close, Escape and Back. Each returns in one step with the same scroll position, pause state and focus on Expand. Forward reopens it. Refresh gives the standalone page. Repeat the cycle and confirm one canvas. Follow a link out of the overlay and return. |
| Moving between pages | Visit every page from the menu, also from a scrolled page and with Back and Forward. The header holds still, the search continues without a jump and the new page starts at the top. Pause on one page and resume on the other. Open each page directly, and follow a project link out of the expanded office. |
| Expanding and closing | Open and close from a scrolled page, after rotating and zooming, while paused, and several times quickly before the move ends. The room and graph move without a jump or a cut edge, and the page returns to the same place at full opacity. Show scrollbars and confirm the page does not shift. With reduced motion nothing moves. |
| Homepage office input | With a mouse, hover and click objects, drag to rotate, double-click to reset and scroll with the wheel over the room. On a phone, swipe up and down starting on an object, pinch, tap the lamp and tap just beside it. Only the page moves. Repeat the clicks and drag while paused, and confirm drawing stops afterwards. Open a story, close it, and follow its link. Rotate, then expand. The angle carries over. Tab past Expand to the object list. |
| Expanded office input | Test drag, wheel, pinch, double tap, arrow keys, plus, minus and 0. Zoom in on the books with the wheel and with a pinch, and read the titles. Open a story, then press Escape twice. Play the violin with site music on. Only one track plays, and closing stops the violin. |
| Office time of day | Click the watch on Home, in the overlay and on `/office`. In the expanded view, Set time opens and closes the same panel. Drag the sun across the strip, use the arrow and Page keys, each preset, My time and Play a day. The watch hands, window and light agree. Play through sunrise and sunset with the lamp on and off, and look for jumps. While paused, a preset changes at once and Play a day is disabled. Escape closes the panel first. The room opens at the local time and keeps up with it, also after the tab was hidden. Load it with the clock at noon, at sunset and at night. The still fades into the hour without a flash of night in the window, and not again when expanding. At night `pond-day.webp` is requested only after the time is set. Block it, and the window stays at night. |
| Office headphones | Turn music on and off on Home and `/office`, also halfway through the move, during a putt and while paused. He wears them only while the site is silent. |
| Office speakers | With music on, the lights and cones follow the beat, also after seeking, and in the quiet intro. Mute, set the volume to 0, pause and play the violin. The cones stop each time. Block the levels JSON. The music still plays. No levels are requested while music is off. |
| Homepage backdrop | The search keeps running after repeated clicks, resizes and a switch between one and two columns, with one canvas in the backdrop. Leaving Home releases both WebGL contexts. Pause stops it with the office. It also stops offscreen, in a hidden tab and while a story is open, and runs behind the expanded office. Clicks on copy, controls, stories and the room start nothing, also after rotating it. Turn off JavaScript, then WebGL. The still remains. Check text contrast while the search passes behind the copy, and that other pages keep the yellow accent and fireflies. |
| Graph search | After editing `graph.js`, compare `depthFirstWalk` with a small graph solved by hand. For example, with edges 0–1, 0–2, 1–3, 2–3 and 3–4 in that order, a search from 0 visits 1, 3 and 2, goes back to 3, visits 4, then goes back to 0. |
| Graduation wizard | On About, verify the poster, then the live model. Disable WebGL or block the model and environment separately. The still remains visible, the page still works and touch scrolling passes over it. |
| Reduced motion and audio | Test the OS preference, CSS effects and still canvas. Verify initial silence with clean storage, opt-in, pause, reload and cross-tab opt-out. Set the volume by mouse, touch and keyboard, then reload. The slider closes when the pointer or focus leaves. |
| ROMnomicon | Open `/romnomicon-demo`, retain the portfolio host and interact with simulated data. Check nested assets. |
| Aligner | Open `/Aligner-Tray-Tracker/demo`. Verify the interactive app, JS and WASM responses, worker scope and cross-origin isolation. An HTML response alone is insufficient. |
| Chatbot | Load `/chatbot/chat` and confirm arrival at `/chatbot` with a notice and no legacy chat requests. |
| Contact | Check labels, focus and layout. **Do not submit without explicit approval**, including on localhost or previews. |

Separate local Vercel script availability and third-party CDN failures from application issues. Record the environment, widths, affected URLs, errors and anything still unverified. See [integration mappings](integrations.md) for expected requests.
