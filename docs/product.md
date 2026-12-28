# What the portfolio does

Alec Patterson's portfolio helps recruiters, collaborators and other developers understand his experience, inspect his projects and contact him. Home pairs the interactive home office with a purple-and-green 3D graph that stays behind the expanded office. About, Projects, Résumé and Contact share its header, palette and graph, and About keeps the graduation wizard. Only the chatbot notice keeps the fireflies, forest background and yellow accent. Visitors should be able to read the content and follow links even if no 3D scene loads.

| Local route | Visitor task |
| --- | --- |
| `/` | Read the introduction, click objects in or expand the [home office](features/home-office.md), navigate the site and find social profiles. |
| `/office` | Explore the 3D home office, its project links and personal stories. Opens above Home from the hero, or as its own page from a direct link. |
| `/about` | Read the career narrative, browse skill icons and review education with the graduation wizard. |
| `/resume` | Review education, experience, skills and project highlights. The downloadable PDF is older than the page. |
| `/projects` | Browse featured and earlier work, then follow available details, demo, download or source links. |
| `/projects/romnomicon` | Compare the Windows public beta with a web demo that simulates files, devices and cards. |
| `/projects/aligner-tracker` | Explore the local-first aligner tracker in development and open its web demo. |
| `/projects/minpoke` | Explore the offline handheld companion in development through screenshots and source. |
| `/contact` | Message Alec on LinkedIn, which he prefers, or use the email form. |
| `/chatbots` | Compare four kinds of chatbot through simulated chats, preview buying a ready-made one, or request customization or implementation. A prototype that no page links to and search engines are asked not to index. |
| `/chatbot` | Read the maintenance notice. The legacy chatbot is offline. |

The portfolio describes these projects. The two [proxied demos](integrations.md) are deployed separately. A demo does not establish that a desktop or device feature is complete. Check [project data](../src/app/data.js) and the case study before updating a claim.

## Proposed work

The ready-made chatbots on `/chatbots` do not exist yet, and the purchase is simulated. [ADR 0009](decisions/0009-chatbot-sales.md) proposes how to sell them. Keep the prototype notice until they can be bought.

[Issue #24](https://github.com/AlecBytes/portfolio/issues/24) proposes a browser-only assistant on the existing chatbot page. Visitors cannot query it today. Keep the notice and offline status accurate until the replacement is verified.
