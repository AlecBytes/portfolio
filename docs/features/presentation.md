# Presentation and interaction

## Home and navigation

Preserve the homepage appearance and layout unless Alec requests a change. On wide screens the introduction takes about 45% of the hero and the [home office](home-office.md) 55%. Follow the [home components](../../src/components/home) and `home-*` classes in [globals.css](../../src/app/globals.css). The header reads `navLinks` and `socialLinks` from [data.js](../../src/app/data.js). The header can stack groups, but the page links must fit on one row at 320px. Keep chatbot access in Projects. Subpages have a separate HomeBtn.

Keep the wizard, fireflies, dark background, yellow accent and glass cards. Use [Tailwind](../../tailwind.config.js) tokens `background`, `foreground`, `muted` and `accent`. Apply `custom-bg` for glass and add `project-card` behind longer text. The custom `xs` breakpoint starts at 480px. Check narrower screens, including descriptions and controls.

## Motion and access

- [GraduationWizard](../../src/components/about/GraduationWizard.jsx) on About gives the stage one accessible image label. The still and rings are decorative within it. Preserve scrolling over the canvas. Recapture [the poster](../../public/models/AlecGrad-poster.webp) if the model changes. Check [loading and failure behavior](../decisions/0002-wizard-poster.md).
- [MotionProvider](../../src/components/MotionProvider.jsx) respects the visitor's motion preference for Framer Motion transforms. RenderModel switches to demand rendering. Give CSS animations their own reduced-motion coverage in globals.css.
- Retain keyboard navigation, visible focus, useful image alternatives and accessible names that distinguish repeated project links. Check that fixed controls leave content reachable.
- [Sound](../../src/components/Sound.jsx) starts off for new visitors. It remembers opt-in under `musicConsent`, falls back to memory when storage is blocked and retries blocked playback on interaction. Turning music off propagates to other tabs. Turning it on does not start other open tabs. The button's pressed state follows actual playback. Other audio pauses it through `holdMusic`.

For visible page changes, refresh the corresponding [README screenshots](../../public/readme) at 1920×1080 in WebP and preserve third-party credits. Review the social preview when Home changes.
