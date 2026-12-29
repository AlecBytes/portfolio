# Application architecture

## Follow a request

1. The App Router resolves a local page under [src/app](../src/app). The [root layout](../src/app/layout.js) sets Inter, global CSS and the metadata base. It wraps page content and sound in MotionProvider and mounts Vercel Analytics and Speed Insights alongside it.
2. The [(home) group](../src/app/%28home%29) holds every page, and the overlay slot that shows `/office` above Home. Its layout shares one live office and one graph. See [ADR 0004](decisions/0004-home-office.md). Its nested `(site)` group adds the header and footer, and `(pages)` inside that adds the fixed graph to everything but Home. A new page there needs a matching file in `@overlay`. See [ADR 0007](decisions/0007-shared-site-shell.md). The [404 page](../src/app/not-found.js) sits outside the groups, so [NotFoundPage](../src/components/NotFoundPage.jsx) adds their layouts itself. Next.js sends it along with every page, so keep it small and a Client Component. Route groups add no URL segment. [Rewritten demos](integrations.md) serve their own documents.
3. Keep each page a Server Component. Export metadata via [pageMetadata](../src/app/metadata.js) with a description, canonical path and optional title. It builds complete Open Graph and Twitter objects because nested metadata is replaced on override. The shared preview is [og-image.jpg](../public/og-image.jpg), a 1200×630 homepage screenshot. Add each new page to [sitemap.js](../src/app/sitemap.js) as well.
4. Compose the background, optional model and feature content. Prefer `src/components/<feature>/index.jsx` for content and put interactivity behind a narrow client boundary. Existing exceptions include the inline [ROMnomicon case study](../src/app/%28home%29/%28site%29/%28pages%29/projects/romnomicon/page.js), [chatbot notice](../src/app/%28home%29/%28site%29/%28pages%29/chatbot/page.js) and dedicated [project details components](../src/components/projects).

## Data and rendering

[App data](../src/app/data.js) exports static project records, navigation, social links and skills. There is no database, application backend or local API route. See [content dependencies](features/content-and-projects.md) for consumers that must change together.

Use `"use client"` for hooks, browser APIs, Framer Motion or React Three Fiber. Keep server-renderable composition outside that boundary. See [ADR 0001](decisions/0001-route-boundaries.md).

Send content that visitors can read before any code runs. An entrance that starts at `opacity: 0` in the server's HTML keeps a page blank until React starts, which takes seconds on a phone. See [motion](features/presentation.md#motion-and-access). Give `preload` to an image only if it is the largest thing on the first screen.

[next.config.mjs](../next.config.mjs) lets browsers keep the music, models and skill icons for a day and the office stills for an hour. Their names do not change with their contents, so returning visitors can see an old file for that long. Give a file a new name if everyone must get it at once.

## Model lifecycle

Import models through [@/components/models](../src/components/models/index.jsx). This client wrapper dynamically imports gltfjsx components with server rendering disabled. They load compressed `*-transformed.glb` assets from [public/models](../public/models) with drei's useGLTF. Render them inside [RenderModel](../src/components/RenderModel.jsx), which supplies a React Three Fiber canvas, Suspense, the dawn environment and a reduced-motion frame loop.

Only the graduation wizard on About is left. It adds its own WebGL check, loading signal and still image, and loads as visitors approach it. See [ADR 0002](decisions/0002-wizard-poster.md) before changing that sequence. The shared canvas alone does not provide a poster. [ModelBoundary](../src/components/ModelBoundary.jsx) keeps a failed wizard from breaking the page.

The home office is separate. It uses its own Three.js version through the `three-office` alias instead of React Three Fiber. Import that alias only in the [office scene](../src/components/office/scene). See the [home office guide](features/home-office.md).
