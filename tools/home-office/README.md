# Home Office v41 · source for issue #30

This standalone preview is the sanitized starting point for [issue #30](https://github.com/AlecBytes/portfolio/issues/30). It is outside Next.js public assets. It does not install a route or change the production app.

## Preview locally

Run from this directory with Node.js, npm and Python 3.

```sh
npm ci --ignore-scripts
python -m http.server 8080 --bind 127.0.0.1
```

Open http://127.0.0.1:8080/ over HTTP so module imports work. On Windows, use py instead of python if needed. The nested lockfile pins Three.js 0.180.0 independently of the portfolio. Do not serve node_modules in production.

## Integration notes

- Start with index.html and app-v41.js for the standalone UI. room.js creates the scene. algorithms.js and agent.js draw the displays. weather.js loads the pond and draws weather effects.
- Move or adapt this code into the portfolio as part of #30. Use a single maintained copy. Scope DOM access, make asset URLs route-independent and implement renderer cleanup. The preview owns its document and animation loop. Its controls represent the expanded experience.
- Preserve room-preview.jpg as a fallback until a matching hero poster is available. The illustrated wall portrait is decorative. The real family photo, its interaction and illustration mode are excluded. Keep them out of imports, including inline data.
- The violin story offers manual playback of the CC0 recording documented in bach-violin-license.txt. Keep three-LICENSE.txt. Background music was excluded because its redistribution terms were unconfirmed.
- The original ChatGPT Site is independent. Bring over selected changes only after reviewing the diff, assets and licenses. Do not copy the original export wholesale. The existing /homeoffice proxy is separate from the planned /office route.
