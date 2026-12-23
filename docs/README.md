# Portfolio documentation

Choose the guide for the change you are making. These guides describe the current site unless a section explicitly identifies a proposal.

| Task | Start here | What to check |
| --- | --- | --- |
| Decide where a feature belongs | [Product](product.md) | Audience, page responsibilities and project status |
| Add a route or change rendering | [Architecture](architecture.md) | Layouts, metadata, client boundaries and model loading |
| Edit a project, skill or career fact | [Content and projects](features/content-and-projects.md) | Shared fields, independent copies, downloads and case studies |
| Change the header, visuals or sound | [Presentation](features/presentation.md) | Mobile layout, theme, accessibility and fallbacks |
| Change the home office scene, overlay or poster | [Home office](features/home-office.md) | File map, privacy rules, poster and experiments |
| Diagnose a demo, chatbot or contact problem | [Integrations](integrations.md) | Entry paths, assets, environment names and service boundaries |
| Set up a checkout or prepare a PR | [Development](development.md) | Commands, file ownership and deployment |
| Verify a change | [Testing](testing.md) | Build, browser coverage and safe integration checks |
| Revisit a design choice | [Decision records](decisions/README.md) | Evidence, consequences and how to supersede a decision |

## Maintenance

GitHub issues track tasks and acceptance criteria. Keep durable behavior in one guide per subject and link to it from related guides. Update affected guides in the same PR as a behavior change. Keep [agent instructions](../AGENTS.md) short and refresh this index when adding or moving a guide.

Before architectural work, review the relevant decision records. Record significant new choices separately and link superseded records forward. Routine fixes need no decision record.
