# Architecture decision records

Read the relevant record before changing a boundary or replacing a design. These records reconstruct established choices from code and history. An accepted retrospective describes what the repository uses today. It does not imply a formal vote or a known original decision date.

| Record | Status | Revisit when changing |
| --- | --- | --- |
| [0001 · Server routes and client components](0001-route-boundaries.md) | Accepted, retrospective | Metadata, route composition or browser-only code |
| [0002 · Graduation wizard and poster](0002-wizard-poster.md) | Accepted, retrospective. Homepage placement superseded by 0004 | Wizard loading or fallback |
| [0003 · Separate demo deployments](0003-demo-rewrites.md) | Accepted, retrospective | Hosting, proxy entries or asset paths |
| [0004 · Home office and /office](0004-home-office.md) | Accepted | Homepage hero, overlay routing or the office renderer |
| [0005 · Homepage palette and backdrop](0005-home-backdrop.md) | Palette accepted. Backdrop superseded by 0006 | Home colors, the graph and grid, or the `(home)` theme |
| [0006 · 3D graph with depth-first search](0006-home-graph-3d.md) | Accepted | The homepage graph, its search, text shading or the move between Home and the expanded office |
| [0007 · Shared header and graph](0007-shared-site-shell.md) | Accepted | Moving a page into the shared header, the graph's owner or the overlay slot |
| [0008 · Office stills by the hour](0008-office-stills.md) | Accepted | The stills shown while the office loads, how one is chosen or how they are drawn |
| [0009 · Chatbot downloads through a hosted checkout](0009-chatbot-sales.md) | Proposed | Selling anything on the site, or replacing the simulated purchase |

## Adding a record

Use the next four-digit number and a descriptive filename. Include status, date if known, context, decision, evidence, rationale and consequences. Identify inferences and record alternatives only when documented. Link the source and relevant issue or PR. Add the record here and link it from the guide it affects.

Use Proposed for an unsettled choice and Accepted once agreed. When replacing a decision, retain the old record, mark it Superseded and link forward to the new one. Link back from the replacement. Keep routine fixes in issues and PRs. Current editing instructions belong in the [guides](../README.md).
