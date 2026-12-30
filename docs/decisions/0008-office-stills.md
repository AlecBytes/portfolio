# 0008 · Show a still of the visitor's hour while the office loads

**Accepted · December 2026**

Replaces the single poster of [ADR 0004](0004-home-office.md).

## Context

The office opens at the visitor's local time, but its poster always showed 10:08 PM without the Santa hat. By day the room changed from night to daylight as it loaded. The fade also began before the graphics card had drawn the first frame, so the stage could be empty for a moment. The pages are static, so the server cannot know the visitor's hour or month.

## Decision

- **Stills** — [office-previews.mjs](../../scripts/office-previews.mjs) draws the live room at the 22 times in [previews.js](../../src/components/office/previews.js), closer together around sunrise and sunset. Each has two widths, stored as finished WebP files.
- **Seasons** — Decorations are a separate transparent layer above the still.
- **Choice** — A short inline script picks the files before the first paint. It is the same function that React uses for later navigation.
- **Handover** — The still stays until the first frame is finished, then fades.

## Rationale

Rendering the page for each visitor would give up static pages and could still only guess their clock. Tinting one picture with CSS cannot move the sunlight across the floor. A whole set for each season would double the files to change one hat. `next/image` cannot choose by the hour, and resizing on request would make the first visitor of each hour wait.

The script opens the real page in a browser, so it needs no second renderer and no code in the site. A still that looks the same keeps its file, so Git stores only real changes.

## Consequences

- A visitor downloads one still of 40 to 92 KB, and one layer more on a holiday: up to 6 KB at Christmas and up to 81 KB on the two New Year's nights, when the view outside changes too. The set takes about 6.5 MB in the repository.
- Near sunrise and sunset the still is at most about 25 minutes off, and its clock hands and moon differ slightly from the live room. The fade covers that.
- The stills must be redrawn when the room changes. See [home office](../features/home-office.md#refresh-the-stills).
- A Content Security Policy would have to allow the inline script.
- `playwright-core` and `sharp` are development dependencies, used only by the script.
