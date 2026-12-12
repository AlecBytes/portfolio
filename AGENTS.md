# AGENTS.md

Alec Patterson's wizard-themed portfolio (alecbytes.com). Standing rules only: task requirements live in GitHub issues, and an explicit request from Alec overrides the defaults here.

## Stack and architecture

- Next.js 16 App Router, React 19, Tailwind 3, React Three Fiber/drei, Framer Motion. JavaScript only (`.js`/`.jsx`), npm, deployed on Vercel. No backend, database, or API routes.
- Routes in `src/app` are thin server components: background image, 3D model, and one content component from `src/components/<feature>/index.jsx`. Put content and interactivity in the feature component.
- `src/app/(sub pages)/layout.js` wraps every route except the homepage. The root layout mounts the fireflies, sound control, and analytics on all routes.
- `src/app/data.js` holds projects (shared by the Projects cards and Résumé), skill icons (shared by About and Résumé), and homepage navigation (`BtnList`). Career facts are written separately in About and Résumé, and Résumé also has a text skills list, so change related copies together.
- Every route exports `pageMetadata(...)` from `src/app/metadata.js`, which sets its canonical URL and social preview.
- `BtnList` drives the orbit angles and the mobile two-column split. Adding or removing an entry changes the homepage layout.

## Commands

- `npm run dev`, `npm run lint`, `npm run build`, `npm start`
- There is no test suite. Lint passes with no warnings; keep it that way.
- Stay on ESLint 9 until the plugins in `eslint-config-next` support 10.

## Conventions

- Import from `src` with `@/`. Match the surrounding file's formatting; do not reformat untouched code.
- Add `"use client"` only where hooks, browser APIs, Framer Motion, or R3F need it. Keep route files as server components so they can export `metadata`.
- Import 3D models from `@/components/models`, whose client wrapper loads them with `ssr: false`, and render them inside `RenderModel`. The model files are gltfjsx output, and its GLBs are the compressed `*-transformed.glb` files in `public/models`.
- Use the theme tokens (`background`, `foreground`, `muted`, `accent`) and the `custom-bg` glass class instead of new colors or card styles. Add `project-card` to darken it behind longer text. `xs` is a custom 480px breakpoint.
- Skill icons are 256px tiles in `public/skills`, listed in `skillIcons`. For a new one, use skillicons.dev if it has the icon; otherwise center the logo on the same `#242938` rounded tile. Do not list skills as text beside the icons.
- Wrap About and Résumé cards in that feature's `ItemLayout`, on the 12-column grid.

## Integrations

Env values live in `.env.local` (gitignored) and Vercel. Never commit or print them.

| Integration | Notes |
| --- | --- |
| Chatbot (`/chatbot`) | A local notice page links to the separately deployed chatbot, proxied at `/chatbot/chat` when `NEXT_CHATBOT_DOMAIN` is set. Its API and static paths in `next.config.mjs` are hardcoded in the chatbot, so do not rename them. |
| ROMnomicon demo (`/romnomicon-demo`) | Separate GitHub Pages deployment, proxied in `next.config.mjs`. Its base path and the trailing slash on the bare route are required. |
| EmailJS contact form | `NEXT_PUBLIC_SERVICE_ID`, `NEXT_PUBLIC_TEMPLATE_ID`, `NEXT_PUBLIC_PUBLIC_KEY`; exposed to the browser. |
| 3D runtime assets | drei fetches its Draco decoder and environment map from third-party CDNs, so models need network access. |

A local page takes precedence over a rewrite for the same path. Changing one proxy must not affect the other. Do not expose upstream URLs in the UI.

## Design constraints

- Keep the wizard/fantasy identity: 3D models, fireflies, dark background, yellow accent, glass cards.
- Do not change the homepage's appearance or layout unless asked.
- Skills are additive. Never remove, recategorize, or restyle existing entries unless asked; they cover everything Alec has used at least once.
- Every page must work on mobile, including descriptions and controls. Respect reduced-motion preferences: `MotionProvider` covers Framer Motion and `RenderModel` covers 3D, but CSS animations need their own rule in `globals.css`.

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
- Parallel writers need separate worktrees, each with its own `npm ci` and `.env.local`. Next.js allows only one build and one dev server per checkout.
- Give each subagent the issue number, owned files, and relevant constraints. Have it return changed files, checks run, and open questions.
- The coordinating agent reviews the combined diff and runs the final checks.
