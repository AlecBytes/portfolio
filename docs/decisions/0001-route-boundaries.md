# 0001 · Keep route metadata on the server

**Accepted · Retrospective · Original decision date unknown**

## Context

Each page needs its own canonical URL and social preview. Interactive features use browser APIs, and the 3D components need dynamic imports with server rendering disabled.

## Decision

Keep page modules as Server Components. Build their metadata with [pageMetadata](../../src/app/metadata.js). Place browser behavior in client components and centralize client-only model imports in the [model wrapper](../../src/components/models/index.jsx). The [About route](../../src/app/%28home%29/%28site%29/%28pages%29/about/page.js) shows the composition.

## Rationale and evidence

The helper documents Next.js replacement of nested metadata. The wrapper documents the client-only restriction on `ssr: false`. The [portfolio refresh](https://github.com/AlecBytes/portfolio/commit/581b1e1aba8505c87791a51d9c03f86f51af8776) provides historical context. The broader rationale is inferred from these constraints. A route can own its preview while its children handle browser interactions.

## Consequences

New pages must supply their own path and description. Adding a hook generally means extracting a client child. Model changes can affect multiple routes through the wrapper. Follow the [architecture guide](../architecture.md).
