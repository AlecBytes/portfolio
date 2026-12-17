# 0003 · Serve separately deployed demos through portfolio paths

**Accepted · Retrospective · Original decision date unknown**

## Context

ROMnomicon and Aligner Tracker publish independent web builds to GitHub Pages. Each build expects its own base path, entry resource and supporting assets.

## Decision

Use full document navigation to portfolio URLs and forward entry and asset requests in [next.config.mjs](../../next.config.mjs). [PR #3](https://github.com/AlecBytes/portfolio/pull/3) introduced the ROMnomicon proxy. [PR #20](https://github.com/AlecBytes/portfolio/pull/20) corrected the Aligner entry and asset scope.

## Rationale and evidence

The configuration documents the directory slash needed to avoid a Pages redirect for ROMnomicon. The Aligner fix explains why requesting a demo directory missed Expo's HTML file and sibling assets. The inferred benefit of separate deployments is that each project can publish its build independently while visitors stay on portfolio URLs.

## Consequences

An upstream release can break a demo without a portfolio change. Reserve the route prefixes, preserve rewrite ordering and verify nested assets and worker behavior after deployment. Use the [route table](../integrations.md) and [smoke checks](../testing.md). The legacy chatbot has its own offline policy.
