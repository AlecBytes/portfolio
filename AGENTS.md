# AGENTS.md

Alec Patterson's wizard-themed portfolio (alecbytes.com). Standing rules only: task requirements live in GitHub issues, and an explicit request from Alec overrides the defaults here.

## Stack and architecture

- Next.js 16 App Router, React 19, Tailwind 3, React Three Fiber/drei, Framer Motion. JavaScript only (`.js`/`.jsx`), npm, deployed on Vercel. No backend, database, or API routes.
- Routes in `src/app` are thin server components: background image, 3D model, and one content component from `src/components/<feature>/index.jsx`. Put content and interactivity in the feature component.
- `src/app/(sub pages)/layout.js` wraps every route except the homepage. The root layout mounts the fireflies, sound control, and analytics on all routes.
- `src/app/data.js` holds projects (shared by the Projects cards and Résumé, in display order), skill icons (shared by About and Résumé), and the homepage header links (`navLinks`, `socialLinks`). The curated Résumé text skills are in `resumeSkillCategories` in the same file, independent of the full icon collection. Career facts are written separately in About and Résumé, so change related copies together.
- Every route exports `pageMetadata(...)` from `src/app/metadata.js`, which sets its canonical URL and social preview.
- `navLinks` must fit on one row at 320px, so check that width when adding an entry. The chatbot is reached from its Projects entry, not the header.
- The homepage layout lives in the `home-*` classes in `globals.css`. `HeroWizard` shows `public/models/AlecGrad-poster.webp`, a still of the model, until the 3D canvas loads or when WebGL is unavailable. Recapture it if the model changes.

## Commands

- `npm run dev`, `npm run lint`, `npm run build`, `npm start`
- There is no test suite. Lint passes with no warnings; keep it that way.
- Use `npm ci` after pulling dependency changes. Node.js 20.9 or later.
- Stay on ESLint 9 until the plugins in `eslint-config-next` support 10.

## Conventions

- Import from `src` with `@/`. Match the surrounding file's formatting; do not reformat untouched code.
- Add `"use client"` only where hooks, browser APIs, Framer Motion, or R3F need it. Keep route files as server components so they can export `metadata`.
- Import 3D models from `@/components/models`, whose client wrapper loads them with `ssr: false`, and render them inside `RenderModel`. The model files are gltfjsx output, and its GLBs are the compressed `*-transformed.glb` files in `public/models`.
- Use the theme tokens (`background`, `foreground`, `muted`, `accent`) and the `custom-bg` glass class instead of new colors or card styles. Add `project-card` to darken it behind longer text. `xs` is a custom 480px breakpoint.
- Skill icons are 256px tiles in `public/skills`, listed in `skillIcons`. For a new one, use skillicons.dev if it has the icon; otherwise center the logo on the same `#242938` rounded tile, or the plain name if there is no official logo. Do not list skills as text beside the icons.
- In the Résumé's text skills lists, keep technologies from Alec's current job first.
- Use root-relative links for pages in this app. Link to proxied apps with a full page load: an absolute URL in `projectsData`, or a plain `<a>`.
- Wrap About and Résumé cards in that feature's `ItemLayout`, on the 12-column grid.

## Integrations

Env values live in `.env.local` (gitignored) and Vercel. Never commit or print them.

| Integration | Notes |
| --- | --- |
| Chatbot (`/chatbot`) | Temporarily offline: `CHATBOT_OFFLINE` in `next.config.mjs` turns off the proxy to the separately deployed chatbot and redirects `/chatbot/chat` to the local notice page. Keep it off until the chatbot's Next.js is upgraded. When on, it is proxied at `/chatbot/chat` using `NEXT_CHATBOT_DOMAIN`. Its API and static paths in `next.config.mjs` are hardcoded in the chatbot, so do not rename them. |
| ROMnomicon demo (`/romnomicon-demo`) | Separate GitHub Pages deployment, proxied in `next.config.mjs`. Its base path and the trailing slash on the bare route are required. If it goes down, remove both the `Live demo` link in `data.js` and the case study's demo buttons, which read their URL from it. |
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
- Do not link to ROMnomicon's main repository until Alec approves it, and never publish ROMs or internal data from it.
- Résumé PDFs in `public/` have no source file here. If page content diverges from them, tell Alec; do not fabricate a replacement.
- Keep third-party credits in the README, and refresh its page screenshots in `public/readme` (1920x1080 WebP) when those pages visibly change.

## Before finishing

1. Run lint and build.
2. Check affected routes in a browser at mobile (<480px) and desktop widths, and look for console errors.
3. If you touched shared layout, dependencies, or `next.config.mjs`, smoke-test every route plus `/chatbot` and `/romnomicon-demo`.
4. Do not submit the contact form during testing without approval; it sends a real email.
5. Report what you could not verify.

## Git and deployment

- Work on a branch and merge through a pull request. Merging to `main` deploys to production, so commit, push, merge, and close issues only when asked.
- Vercel builds a preview for each pull request. Wait for its check before merging, then confirm the change on www.alecbytes.com.
- Stage files by name. Do not commit unrelated changes or discard Alec's uncommitted work.
- `next dev` maintains the marked Next.js blocks at the end of this file. Leave them unedited, commit them when they change, and put project rules above them.

## Subagents

- Delegate only independent work with clear file ownership. Read-only research, link checks, and review are good candidates.
- Give these files one writer at a time: `src/app/data.js`, `src/app/layout.js`, `src/components/resume/index.jsx`, `next.config.mjs`, `package.json` with its lockfile, and `README.md`. Most content work overlaps in them, so run it in sequence.
- Settle shared data shapes before splitting up work that depends on them.
- Parallel writers need separate worktrees, each with its own `npm ci` and `.env.local`. Next.js allows only one build and one dev server per checkout.
- Give each subagent the issue number, owned files, and relevant constraints. Have it return changed files, checks run, and open questions.
- The coordinating agent reviews the combined diff and runs the final checks.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
