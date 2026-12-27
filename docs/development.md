# Development workflow

Use Node.js 20.9 or newer and npm. Check [package.json](../package.json) for the installed stack and scripts. Use JavaScript (.js and .jsx), Next.js 16 App Router, React 19 and Tailwind 3. Stay on ESLint 9 until the eslint-config-next plugins support 10.

| Command | When to use it |
| --- | --- |
| `npm ci` | Install from the lockfile on a fresh checkout and after pulling dependency changes. |
| `npm run dev` | Start local development on the default port 3000. |
| `npm run lint` | Run ESLint across the repo. Keep it warning-free. |
| `npm run build` | Compile a production build. |
| `npm start` | Serve that build for [browser checks](testing.md). |
| `npm run office:previews` | Redraw the [office stills](features/home-office.md#refresh-the-stills) after the room changes. Needs the site running and Google Chrome. |

Read the relevant installed guide in `node_modules/next/dist/docs/` before coding. Follow [route boundaries](architecture.md), use `@/` for src imports and match nearby formatting. Leave unrelated code untouched. Keep environment values in ignored `.env.local` and Vercel. See [integrations](integrations.md) for names.

## Coordinating work

Delegate only independent tasks. Supply the issue number, owned files and constraints. Ask for changed files, checks and open questions. Agree on shared data shapes before splitting dependent work. Read-only research and review can run independently.

Use one writer at a time per shared file, especially `src/app/data.js`, `src/app/layout.js`, `src/components/resume/index.jsx`, `next.config.mjs`, `README.md` and the package manifest with its lockfile. Sequence overlapping content edits. Parallel writers need separate worktrees with their own npm ci and .env.local. Limit each checkout to one build and one dev server. The coordinator reviews the combined diff and runs final checks.

## Shipping

1. Work on a branch. Preserve local edits, stage files by name and exclude unrelated changes. Commit, push, merge or close issues only when requested.
2. Update [relevant guides](README.md) alongside behavior and review [decisions](decisions/README.md) for architecture changes. Keep generated Next.js blocks at the end of AGENTS.md untouched and include generated changes when committing.
3. Run [validation](testing.md) and report limitations in the PR. Use a pull request for changes to main.
4. Wait for Vercel's preview check before an authorized merge. Merging to main deploys production. Confirm the change on [www.alecbytes.com](https://www.alecbytes.com/) afterward.
