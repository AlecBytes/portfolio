# AGENTS.md

Alec Patterson's wizard-themed portfolio (alecbytes.com). GitHub issues define tasks. Alec's explicit instructions override defaults.

## Read for the task

Choose only the relevant guides from the [documentation index](docs/README.md). Follow the linked rules for the area you change.

| Task | Read |
| --- | --- |
| Decide scope or page responsibilities | [Product](docs/product.md) |
| Add pages, metadata or model loading | [Architecture](docs/architecture.md) |
| Edit projects, career facts, skills or PDFs | [Content and projects](docs/features/content-and-projects.md) |
| Change layout, navigation, sound or motion | [Presentation](docs/features/presentation.md) |
| Change the 3D home office or `/office` | [Home office](docs/features/home-office.md) |
| Touch proxies, email or analytics | [Integrations](docs/integrations.md) |
| Set up, coordinate or ship work | [Development](docs/development.md) |
| Choose checks | [Testing](docs/testing.md) |

Update affected guides alongside behavior. Review [decision records](docs/decisions/README.md) before architectural work. Record significant new choices and link superseded records forward. Skip trivial fixes.

## Standing constraints

- Next.js 16 App Router, React 19, Tailwind 3, JavaScript only, npm. No backend, database or API routes. Use @/ imports from src and match surrounding formatting without unrelated edits.
- Keep routes thin Server Components exporting metadata via `pageMetadata`. Put content in feature components. Use `"use client"` only for hooks, browser APIs, Framer Motion or R3F. Import models via `@/components/models` inside RenderModel.
- Every page except Chatbot uses the purple-and-green palette and shares one live 3D graph. Home, About, Projects and Résumé put text straight on the graph. Contact and the project detail pages use glass cards. Preserve the graduation wizard on About. Chatbot keeps the fireflies, forest background and yellow accent. Keep the two themes separate. Use theme tokens and `custom-bg`. Do not change homepage appearance or layout unless asked. Recapture the matching poster if the wizard changes, and run `npm run office:previews` if the office does. Never add the real family photo or illustration mode to the office.
- Support mobile descriptions and controls, keyboard access and reduced motion including CSS. Keep navLinks on one row at 320px and chatbot access in Projects.
- Never invent or inflate career facts, metrics, certifications, features, links or images. Ask Alec or flag gaps. Avoid data engineering and technical leadership claims. Name specific Azure products. Update About and Résumé together, report PDF drift and never fabricate replacements. Skills are additive unless asked otherwise.
- Label unfinished work as in development and separate working features from plans. Verify external links before publishing. Report dead links without guessing replacements. Preserve credits and refresh affected README screenshots at 1920×1080 WebP for visible changes.
- Require Alec's approval for ROMnomicon main repository links. An existing Source entry does not authorize new links. Never publish ROMs or internal data.
- Never commit or print environment values. Keep the legacy chatbot offline pending its Next.js upgrade and preserve its hardcoded paths. Issue #24 is proposed. Keep proxies independent, hide upstream URLs and use full loads for demos. Use root-relative links for local pages.

## Verification and delivery

- Use Node.js 20.9+ and npm ci after pulling dependency changes. Stay on ESLint 9 until eslint-config-next plugins support 10.
- Run `npm run lint` without warnings and `npm run build`. Check affected pages below 480px and on desktop, including console errors. For shared layout, dependency or next.config.mjs changes, smoke-test all routes including the chatbot and both demos. Report verification gaps. Never submit the contact form without approval.
- Use a branch and PR. Stage by name, preserve local work and exclude unrelated changes. Commit, push, merge and close issues only when asked. Wait for Vercel's preview check before merging. Main deploys to production, so verify www.alecbytes.com afterward.
- Delegate only independent tasks with clear ownership. Follow [coordination rules](docs/development.md) for shared files, worktrees and handoffs. Agree on data shapes first. The coordinator reviews the combined diff and runs final checks.
- Keep both Next.js blocks last and unedited. Include generated changes when committing.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
