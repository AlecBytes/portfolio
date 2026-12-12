# AGENTS.md

Alec Patterson's wizard-themed portfolio (alecbytes.com). Standing rules only: task requirements live in GitHub issues, and an explicit request from Alec overrides the defaults here.

## Stack and architecture

- Next.js 14 App Router, React 18, Tailwind 3, React Three Fiber/drei, Framer Motion. JavaScript only (`.js`/`.jsx`), npm, deployed on Vercel. No backend, database, or API routes.
- Routes in `src/app` are thin server components: background image, 3D model, and one content component from `src/components/<feature>/index.jsx`. Put content and interactivity in the feature component.
- `src/app/(sub pages)/layout.js` wraps every route except the homepage. The root layout mounts the fireflies, sound control, and analytics on all routes.
- `src/app/data.js` holds the project list and homepage navigation (`BtnList`). The résumé page hardcodes its own copy of projects, and About and Résumé each hardcode skills and career facts, so change related copies together.
- `BtnList` drives the orbit angles and the mobile two-column split. Adding or removing an entry changes the homepage layout.

## Commands

- `npm run dev`, `npm run lint`, `npm run build`, `npm start`
- There is no test suite. Lint currently passes with two `no-img-element` warnings for the skillicons images; add no new ones.
- Stop the dev server before building; both write to `.next`.

## Conventions

- Import from `src` with `@/`. Match the surrounding file's formatting; do not reformat untouched code.
- Add `"use client"` only where hooks, browser APIs, Framer Motion, or R3F need it. Keep route files as server components so they can export `metadata`.
- Load 3D models with `next/dynamic` and `ssr: false`, inside `RenderModel`. `src/components/models` is gltfjsx output, and its GLBs are the compressed `*-transformed.glb` files in `public/models`.
- Use the theme tokens (`background`, `foreground`, `muted`, `accent`) and the `custom-bg` glass class instead of new colors or card styles. `xs` is a custom 480px breakpoint.
- Wrap About and Résumé cards in that feature's `ItemLayout`, on the 12-column grid.

## Integrations

Env values live in `.env.local` (gitignored) and Vercel. Never commit or print them.

| Integration | Notes |
| --- | --- |
| Chatbot (`/chatbot`) | Separate deployment, proxied in `next.config.mjs` via `NEXT_CHATBOT_DOMAIN`. If that is unset, the build fails on invalid rewrites. |
| ROMnomicon demo (`/romnomicon-demo`) | Separate GitHub Pages deployment, proxied in `next.config.mjs`. Its base path and the trailing slash on the bare route are required. |
| EmailJS contact form | `NEXT_PUBLIC_SERVICE_ID`, `NEXT_PUBLIC_TEMPLATE_ID`, `NEXT_PUBLIC_PUBLIC_KEY`; exposed to the browser. |
| skillicons.dev | Skills image built from a list of IDs in the URL. Check that an ID is supported before adding it; use text for anything without an icon. |
| 3D runtime assets | drei fetches its Draco decoder and environment map from third-party CDNs, so models need network access. |

A local page takes precedence over a rewrite for the same path. Changing one proxy must not affect the other. Do not expose upstream URLs in the UI.

## Design constraints

- Keep the wizard/fantasy identity: 3D models, fireflies, dark background, yellow accent, glass cards.
- Do not change the homepage's appearance or layout unless asked.
- Skills are additive. Never remove, recategorize, or restyle existing entries unless asked; they cover everything Alec has used at least once.
- Every page must work on mobile, including descriptions and controls. Respect reduced-motion preferences in new animation.

## Content accuracy

- Never invent or inflate roles, dates, metrics, duties, certifications, project features, links, or images. Ask Alec or flag the gap.
- Do not describe Alec's work as data engineering or technical leadership. Name specific Azure products rather than claiming general Azure expertise.
- Label unfinished projects as in development and separate what works from what is planned.
- Verify external links before publishing. Report dead ones; do not guess replacements or ship placeholders.
- ROMnomicon's main repository is private. Never link to it or expose its code, ROMs, or internal data.
- Résumé PDFs in `public/` have no source file here. If page content diverges from them, tell Alec; do not fabricate a replacement.
- Keep third-party credits in the README.

## Before finishing

1. Run lint and build.
2. Check affected routes in a browser at mobile (<480px) and desktop widths, and look for console errors.
3. If you touched shared layout, dependencies, or `next.config.mjs`, smoke-test every route plus `/chatbot` and `/romnomicon-demo`.
4. Do not submit the contact form during testing without approval; it sends a real email.
5. Report what you could not verify. Do not deploy or close issues unless asked.

## Subagents

- Delegate only independent work with clear file ownership. Read-only research, link checks, and review are good candidates.
- Give these files one writer at a time: `src/app/data.js`, `src/app/layout.js`, `src/components/resume/index.jsx`, `next.config.mjs`, `package.json` with its lockfile, and `README.md`. Most content work overlaps in them, so run it in sequence.
- Settle shared data shapes before splitting up work that depends on them.
- Parallel writers need separate worktrees, each with its own `npm ci` and `.env.local`. Never run two builds or dev servers in one checkout.
- Give each subagent the issue number, owned files, and relevant constraints. Have it return changed files, checks run, and open questions.
- The coordinating agent reviews the combined diff and runs the final checks.
