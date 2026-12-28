# Editing portfolio content

## Trace project changes

Start in [projectsData](../../src/app/data.js). Give each project a stable unique id. [Projects](../../src/components/projects/index.jsx) partitions entries by `featured`, retaining array order within each group. [Résumé](../../src/components/resume/index.jsx) maps the array in order and uses highlights, stack, dates, links and notes. Check both views after editing.

| Consumer | Dependency |
| --- | --- |
| [ROMnomicon](../../src/app/%28home%29/%28site%29/%28pages%29/projects/romnomicon/page.js) | Looks up `Download Beta` and `Live demo` by label. |
| [Aligner Tracker](../../src/components/projects/AlignerTrackerDetails.jsx) | Looks up `aligner-tracker` and reads `Live demo` and `Source`. |
| [MinPoke](../../src/components/projects/MinPokeDetails.jsx) | Looks up `minpoke` and reads `Source`. |
| [Home office](../../src/components/office/content.js) | Reads `Live demo` for `romnomicon` and `aligner-tracker`, `Source` and `Details` for `minpoke` and the GitHub social link. Its descriptions are independent copies. |

Search consumers before renaming an id or label. Several lookups immediately read `.href` and will fail if the link disappears. Update independent case study prose, screenshots, route metadata and project status together. Label unfinished work as in development and distinguish working features, simulations and plans.

Use real screenshots with descriptive alt text. Verify each external destination before publishing. Report dead links and use a note for unavailable destinations. Never invent a replacement, image or feature. Use root-relative local links and [full page loads for demos](../integrations.md).

A ROMnomicon Source link [already exists in project data](https://github.com/AlecBytes/portfolio/commit/076a92328463d8864834ec8080bd85413ad08ff0). Keep Alec's approval requirement for linking the main repository. Do not extend that link to new surfaces without approval. Never publish ROMs or internal data.

## Chatbots page

[content.js](../../src/components/chatbots/content.js) holds the four kinds of chatbot, the planned downloads and the request options. [demos.js](../../src/components/chatbots/demos.js) holds the chats, matched by id. They run in the browser without a model. The shop is fictional, so keep its simulation label. The prices are drafts, so keep that label until Alec sets the final ones. Never add a feature or checkout link that he has not confirmed. This page is separate from the `/chatbot` notice.

## Career facts and PDFs

Compare [About](../../src/components/about/index.jsx) and [Résumé](../../src/components/resume/index.jsx) whenever a career or education fact changes. Their prose is independent. Use each feature's own ItemLayout on the 12-column grid. Check related home copy and metadata as well.

Confirm roles, dates, metrics, duties and certifications with Alec if uncertain. Avoid claims of data engineering or technical leadership. Name the specific Azure products used.

The [résumé route](../../src/app/%28home%29/%28site%29/%28pages%29/resume/page.js) labels [resume.pdf](../../public/resume.pdf) as November 2025 and points readers to the page for current experience. Open the linked file and compare it with the page before removing that notice. Report discrepancies to Alec. The PDFs in public have no editable source here. Never fabricate a replacement or substitute another PDF by filename.

## Skills

- Both pages render [SkillIcons](../../src/components/SkillIcons.jsx) from `skillIcons`. This collection covers everything used at least once. Append entries only unless Alec asks for removal, recategorization or restyling.
- Add a 256px SVG tile under [public/skills](../../public/skills) matching the id. Prefer skillicons.dev. Otherwise center the logo on the same rounded `#242938` tile, using the plain name if there is no official logo. Keep names accessible without adjacent text labels.
- Edit `resumeSkillCategories` independently for the curated résumé text. Put current-job technologies first. Adding an icon does not add a text entry.
