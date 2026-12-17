# Application architecture

## Follow a request

1. The App Router resolves a local page under [src/app](../src/app). The [root layout](../src/app/layout.js) sets Inter, global CSS and the metadata base. It wraps page content, fireflies and sound in MotionProvider and mounts Vercel Analytics and Speed Insights alongside it.
2. [Home](../src/app/page.js) renders directly under the root. The [subpage layout](../src/app/%28sub%20pages%29/layout.js) adds a padded main region and HomeBtn everywhere else in the local app. The route group adds no URL segment. [Rewritten demos](integrations.md) serve their own documents.
3. Keep each page a Server Component. Export metadata via [pageMetadata](../src/app/metadata.js) with a description, canonical path and optional title. It builds complete Open Graph and Twitter objects because nested metadata is replaced on override. The shared preview is [og-image.jpg](../public/og-image.jpg), a 1200×630 homepage screenshot.
4. Compose the background, optional model and feature content. Prefer `src/components/<feature>/index.jsx` for content and put interactivity behind a narrow client boundary. Existing exceptions include the inline [ROMnomicon case study](../src/app/%28sub%20pages%29/projects/romnomicon/page.js), [chatbot notice](../src/app/%28sub%20pages%29/chatbot/page.js) and dedicated [project details components](../src/components/projects).

## Data and rendering

[App data](../src/app/data.js) exports static project records, navigation, social links and skills. There is no database, application backend or local API route. See [content dependencies](features/content-and-projects.md) for consumers that must change together.

Use `"use client"` for hooks, browser APIs, Framer Motion or React Three Fiber. Keep server-renderable composition outside that boundary. See [ADR 0001](decisions/0001-route-boundaries.md).

## Model lifecycle

Import models through [@/components/models](../src/components/models/index.jsx). This client wrapper dynamically imports gltfjsx components with server rendering disabled. They load compressed `*-transformed.glb` assets from [public/models](../public/models) with drei's useGLTF. Render them inside [RenderModel](../src/components/RenderModel.jsx), which supplies a React Three Fiber canvas, Suspense, the dawn environment and a reduced-motion frame loop.

About uses the hat, Résumé the book and Projects the staff. Home adds its own WebGL check, loading signal and still image. See [ADR 0002](decisions/0002-wizard-poster.md) before changing that sequence. The shared canvas alone does not provide the home poster fallback.
