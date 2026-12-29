# Presentation and interaction

## Home and navigation

Preserve the homepage appearance and layout unless Alec requests a change. On wide screens the introduction takes about 45% of the hero and the [home office](home-office.md) 55%. Follow the [home components](../../src/components/home) and `home-*` classes in [globals.css](../../src/app/globals.css). See [the backdrop](#homepage-backdrop) for the 3D graph. The header reads `navLinks` and `socialLinks` from [data.js](../../src/app/data.js). The header can stack groups, but the page links must fit on one row at 320px. Keep chatbot access in Projects.

Every page except `/office` shares the header, footer and graph through [SiteShell](../../src/components/home/SiteShell.jsx). They stay in place while visitors move between pages. Inner pages start with [PageTitle](../../src/components/PageTitle.jsx). See [ADR 0007](../decisions/0007-shared-site-shell.md).

In the header and hero, link to other pages with [PageLink](../../src/components/home/PageLink.jsx). While the 3D room is loading, it fetches a page ahead only when a visitor points at, touches or focuses the link, so the room is ready sooner.

The graph theme is the look of every page. `graph-theme` in globals.css sets its palette: lavender `accent`, green `primary` and a near-black purple `background`. The 404 page uses it too. The yellow values above it are the older default, which no page uses. Use [Tailwind](../../tailwind.config.js) tokens `background`, `foreground`, `muted`, `accent` and `primary`. `primary` is for solid buttons. Apply `custom-bg` for glass and add `project-card` behind longer text. About, Projects, Résumé and Chatbot have no cards, so the graph shows as it does on Home. Add `graph-copy` around longer text there and `isolate` to the section that holds it. Contact and the project detail pages use the lighter `page-card`. Use `on-graph` for small text or headings outside either. The custom `xs` breakpoint starts at 480px. Check narrower screens, including descriptions and controls.

## Homepage backdrop

A 3D graph runs behind the header, the text and the office. A green pulse performs a depth-first search of every vertex, then starts another. Bright green is the current path, which fades behind the pulse like the tail of a comet, and dim green is finished. Each vertex flares when the pulse reaches it. [ADR 0006](../decisions/0006-home-graph-3d.md) explains the design.

| Change | File in [backdrop](../../src/components/home/backdrop) |
| --- | --- |
| Vertices, edges, camera, colors or the search | `graph.js` |
| First frame, also shown without JavaScript | `BackdropStill.jsx` |
| 3D scene and animation | `renderer.js` |
| Loading and the one canvas that every page shares | `BackdropProvider.jsx` |
| Pause, visibility, pointer, clicks, page changes and filling the window | `LiveBackdrop.jsx` |

- Keep the name, message and office as the focus. If the scene feels busy, reduce glow, movement and vertices first. The graph may pass behind copy, so keep the shade, letter halo and small-text patches in globals.css.
- Reserve green for the search and the primary action. Use lavender for other emphasis and monospace only for small technical lines.
- Change the still and the renderer together so the scene fades in without a jump. Both take the tail from `tailLook` in `graph.js`.
- Keep the graph cheap to draw. It uses at most 1.5 pixels per CSS pixel and spheres just detailed enough for the nearest vertices to look round.
- The one Pause button, beside the sound button, stops the office and the backdrop. The backdrop also stops offscreen, in a hidden tab and while a story is open. It keeps running behind the expanded office, on `/office` and on the inner pages, where it is fixed to the window. Text outside a card there needs the halo and patch. With reduced motion the still shows a search in progress.
- A click or tap on empty hero space starts a search at the nearest vertex. Links, buttons, copy, selected text, stories and the room never do. The live room prevents the default action of its own clicks, which is how the backdrop knows. Neither does the expanded office, which keeps its own gestures. The canvas itself ignores the pointer and is hidden from assistive technology.

## Motion and access

- [GraduationWizard](../../src/components/about/GraduationWizard.jsx) on About gives the stage one accessible image label. The still and rings are decorative within it. Preserve scrolling over the canvas. Recapture [the poster](../../public/models/AlecGrad-poster.webp) if the model changes. Check [loading and failure behavior](../decisions/0002-wizard-poster.md).
- [MotionProvider](../../src/components/MotionProvider.jsx) respects the visitor's motion preference for Framer Motion transforms. RenderModel switches to demand rendering. Give CSS animations their own reduced-motion coverage in globals.css.
- [ItemLayout](../../src/components/ItemLayout.jsx) fades content in as visitors scroll to it. On the first load, whatever is already on the screen stays put, because the server sends it visible. After a move between pages it arrives too. The contact form follows the same rule. With reduced motion items fade without growing.
- Retain keyboard navigation, visible focus, useful image alternatives and accessible names that distinguish repeated project links. Check that fixed controls leave content reachable.
- [Sound](../../src/components/Sound.jsx) starts off for new visitors. It remembers opt-in under `musicConsent`, falls back to memory when storage is blocked and retries blocked playback on interaction. Turning music off propagates to other tabs. Turning it on does not start other open tabs. The button's pressed state follows actual playback. Other audio pauses it through `holdMusic`. The volume slider opens beside the button on hover, tap or keyboard focus. Beside the pause button it opens past it, or over it on phones. It starts at 50%, is saved under `musicVolume` and turns music on if raised while off. It is hidden on iPhones and iPads, which ignore volume set by a page.

For visible page changes, refresh the corresponding [README screenshots](../../public/readme) at 1920×1080 in WebP and preserve third-party credits. Review the social preview when Home changes.
