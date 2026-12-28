# Integration routes and services

Read [next.config.mjs](../next.config.mjs) before changing a route. A local page takes precedence over a matching rewrite here. Test each integration independently after a proxy change. Keep upstream URLs out of the UI.

## Home office

`/homeoffice` serves the separately hosted ChatGPT Site through an external rewrite. It is independent of the local [`/office` page](features/home-office.md), which must not request anything from the Site. The room sets its document base to `/homeoffice/` at the bare entry so the nested rewrite can proxy its scripts, textures and photos. Use a full page load. Check the address bar, both room views and the photo dialogs on preview. A separate apex-to-www redirect, if configured in Vercel, runs before these rules.

## GitHub Pages demos

Use a full page load so each app initializes its own document. Use an absolute portfolio URL in [projectsData](../src/app/data.js) or a plain `<a>`. Preserve case and keep the specific entry before the matching wildcard. See [ADR 0003](decisions/0003-demo-rewrites.md).

| Public entry | Upstream mapping | What can break |
| --- | --- | --- |
| `/romnomicon-demo` | Target the demo directory with its trailing slash. Forward `/romnomicon-demo/:path*` under the same base. | The build uses `/romnomicon-demo/` as its base. Omitting the slash on the bare entry's destination can redirect visitors off the site. |
| `/Aligner-Tray-Tracker/demo` | Target `demo.html` without a trailing slash. Forward the entire `/Aligner-Tray-Tracker/:path*` prefix. | Expo assets, WASM and the isolation worker live alongside the entry. A wildcard under only the demo path misses them. |

If ROMnomicon's demo goes down, remove the shared Live demo link, the [case study](../src/app/%28home%29/%28site%29/%28pages%29/projects/romnomicon/page.js) lookup and its demo buttons together. Check Home, Projects and Résumé. See [label dependencies](features/content-and-projects.md) before changing either demo.

## Chatbot today

[The notice](../src/app/%28sub%20pages%29/chatbot/page.js) is local. The `CHATBOT_OFFLINE` code flag disables the legacy proxy even with an origin configured. When there is no active origin, `/chatbot/chat` temporarily redirects to `/chatbot`. Keep the legacy app offline pending its Next.js upgrade. [PR #21](https://github.com/AlecBytes/portfolio/pull/21) documents the shutdown.

For maintenance, the legacy configuration requires the flag off and `NEXT_CHATBOT_DOMAIN` set to an origin without a trailing slash. It maps `/chatbot/chat` to the upstream root, `/chatbot/api/:path*` to `/api/:path*` and `/chatbot-static/_next/:path*` to the same static path upstream. The legacy client hardcodes these paths. Preserve them while that integration remains. Restoring the launch link would be a separate page edit.

### Proposed replacement

[Issue #24](https://github.com/AlecBytes/portfolio/issues/24) proposes local retrieval in the browser on the dedicated page. It supersedes the plan to restore paid inference. No replacement is integrated. Keep the notice until validation, protect queries from analytics and network transmission, and verify rollback before removing legacy configuration. Credential remediation remains a separate task.

## Contact and measurement

[Form.jsx](../src/components/contact/Form.jsx) on Contact and [RequestForm.jsx](../src/components/chatbots/RequestForm.jsx) on Chatbots use React Hook Form and report results through Sonner. Both send through [sendMessage.js](../src/components/contact/sendMessage.js), which calls EmailJS directly from the browser. It maps name, reply address and message into template parameters and requests a five-second throttle. A chatbot request puts the kind of help and the chatbot at the top of the message. Even a local test can send real email. **Never submit without approval.**

Configure `NEXT_PUBLIC_SERVICE_ID`, `NEXT_PUBLIC_TEMPLATE_ID` and `NEXT_PUBLIC_PUBLIC_KEY` in ignored local environment settings and Vercel for email delivery. These names refer to browser-visible settings. Never print or commit values.

The [root layout](../src/app/layout.js) includes Vercel Analytics and Speed Insights on local pages. Check deployment-specific script failures separately from application errors. The 3D models also need network access for drei's Draco decoder and environment map.
