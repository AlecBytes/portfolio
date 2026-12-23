# Presentation and interaction

## Home and navigation

Preserve the homepage appearance and layout unless Alec requests a change. On wide screens the introduction takes about 45% of the hero and the [home office](home-office.md) 55%. Follow the [home components](../../src/components/home) and `home-*` classes in [globals.css](../../src/app/globals.css). See [the backdrop](#homepage-backdrop) for the graph and grid. The header reads `navLinks` and `socialLinks` from [data.js](../../src/app/data.js). The header can stack groups, but the page links must fit on one row at 320px. Keep chatbot access in Projects. Subpages have a separate HomeBtn.

Keep the wizard, fireflies, dark background, yellow accent and glass cards on the other pages. Home and `/office` replace the palette through `graph-theme` in globals.css: lavender `accent`, green `primary` and a near-black purple `background`. Never change the shared values to restyle Home. Use [Tailwind](../../tailwind.config.js) tokens `background`, `foreground`, `muted`, `accent` and `primary`. `primary` is for solid buttons and matches `accent` outside Home. Apply `custom-bg` for glass and add `project-card` behind longer text. The custom `xs` breakpoint starts at 480px. Check narrower screens, including descriptions and controls.

## Homepage backdrop

A purple floor grid and a floating graph run behind the header and both hero columns. A green pulse follows a shortest path. [ADR 0005](../decisions/0005-home-backdrop.md) explains the design.

| Change | File in [backdrop](../../src/components/home/backdrop) |
| --- | --- |
| Vertices, edges, horizon, colors or the pathfinding | `graph.js` |
| First frame, also shown without JavaScript | `BackdropStill.jsx` |
| Animation and drawing | `renderer.js` |
| Start, pause, visibility, pointer and clicks | `HeroBackdrop.jsx` |

- Keep the name, message and office as the focus. If the scene feels busy, reduce glow, movement and vertices first. Keep vertices away from copy and controls at every width.
- Reserve green for the route, the floor signal and the primary action. Use lavender for other emphasis and monospace only for small technical lines.
- Change the still and the renderer together so the canvas replaces the still without a jump.
- The hero's one Pause button stops the office and the backdrop. The backdrop also stops offscreen, in a hidden tab and under the expanded office. With reduced motion the still shows a complete route.
- A click or tap on empty hero space starts a route. Links, buttons, copy, selected text and the room never do. The canvas itself ignores the pointer and is hidden from assistive technology.

## Motion and access

- [GraduationWizard](../../src/components/about/GraduationWizard.jsx) on About gives the stage one accessible image label. The still and rings are decorative within it. Preserve scrolling over the canvas. Recapture [the poster](../../public/models/AlecGrad-poster.webp) if the model changes. Check [loading and failure behavior](../decisions/0002-wizard-poster.md).
- [MotionProvider](../../src/components/MotionProvider.jsx) respects the visitor's motion preference for Framer Motion transforms. RenderModel switches to demand rendering. Give CSS animations their own reduced-motion coverage in globals.css.
- Retain keyboard navigation, visible focus, useful image alternatives and accessible names that distinguish repeated project links. Check that fixed controls leave content reachable.
- [Sound](../../src/components/Sound.jsx) starts off for new visitors. It remembers opt-in under `musicConsent`, falls back to memory when storage is blocked and retries blocked playback on interaction. Turning music off propagates to other tabs. Turning it on does not start other open tabs. The button's pressed state follows actual playback. Other audio pauses it through `holdMusic`.

For visible page changes, refresh the corresponding [README screenshots](../../public/readme) at 1920×1080 in WebP and preserve third-party credits. Review the social preview when Home changes.
