# Four live website projects added

Updated 27 November 2026. The Websites filter now has **5 cards**, including the preserved Bloom concept. All has **10 cards**. Posters (1), Logos (1), UI/UX (1) and Creative Designs (2) are unchanged.

## Exact destinations and preview provenance

| Project | Exact live URL | Thumbnail | External browser check |
|---|---|---|---|
| HS Web Studio | https://hs-web-studio-zda.caffeine.xyz/ | Actual 1440×1014 homepage screenshot, locally optimized WebP | Exact URL/new tab; homepage content loaded; screenshot navigation returned HTTP 200 |
| Positive Vibe | https://subahariharanhspositivevibe.lovable.app/ | Actual 1440×1014 homepage screenshot, locally optimized WebP | Exact URL/new tab; welcome content loaded; screenshot navigation returned HTTP 200 |
| Waste2Worth | https://waste2worth.youware.app/ | Original SVG illustration, explicitly labelled illustrated project preview, not a screenshot | Exact URL/new tab verified. Automated Chromium navigation returned HTTP 403 and the site's security-verification screen. Full page interaction could not be verified in that browser. |
| AI Web Project | https://harithaharan36-ai.github.io/aiweb/ | Actual 1440×1014 homepage screenshot of AI Quest Academy, locally optimized WebP | Exact URL/new tab; learning-platform content loaded; screenshot navigation returned HTTP 200 |

Waste2Worth's page content was separately retrievable by the page-fetch tool, but an actual browser screenshot of its content could not be captured because of the verification screen. No challenge was bypassed and no challenge screenshot is presented as a project screenshot. Its illustrated thumbnail depicts environmental/community action rather than claiming to reproduce the site's UI. The original URL is retained without proxies, redirects or placeholder links.

## Implementation

- `src/data.js`: four live Website entries inserted after Bloom; all six original records preserved byte-for-byte.
- `src/components/ProjectCardContent.jsx`: reuses the existing `.project-visual`, `.project-art`, labels, hover overlay and `.project-info` structure. Live projects use ordinary external anchors with `target="_blank"` and `rel="noopener noreferrer"`; original concepts retain their preview dialogs.
- `src/App.jsx`: portfolio-card contents use the component. The project-collection label and portfolio-only explanatory copy now accurately distinguish live sites from concepts.
- `src/styles.css`: one appended rule positions local screenshots inside the existing artwork frame. All previous CSS is unchanged.
- `public/projects/live/`: three screenshot WebPs and one illustrated SVG.

Every live project has a clickable preview and an accessible View Project arrow action. The existing mobile style hides the small metadata arrow, but the entire preview remains clickable. Original 1.42:1 frame geometry, spacing, type and hover zoom are retained. No external thumbnail requests are needed at runtime.

## Executed tests

- Production build passed; existing two upstream Zod comment-annotation warnings remain harmless.
- **43 Node tests + 47 Chromium tests = 90 passed** in final runs.
- Tested Websites/All counts and all other filter counts; all four exact names/categories; Bloom modal preservation; both new-tab actions for each new card with deterministic intercepted destinations.
- Separately clicked the actual live previews without interception. Each opened its exact destination with no opener access; three loaded their actual content, and Waste2Worth showed the limitation above.
- Tested images, no page errors, zero horizontal overflow, and identical card aspect ratios at 320, 390, 768, 1024 and 1440 px.
- Existing order form, blank-state progress, uploads/failure handling, routing, admin, accessibility, portfolio inquiry, hero physics and reduced-motion regressions all passed.
- Production dependency audit reported zero vulnerabilities.

## Preservation and limitations

Compared the previous and current `App.jsx` after masking only the Works section and the new component import: everything else matched exactly. Removing the single appended preview CSS rule reproduced the original stylesheet hash. Removing the four new data-entry lines reproduced the original data file exactly. Order modules, backend/database configuration, logo assets and hero implementation are unchanged.

The regression server used a separate disposable SQLite database; it was stopped after testing. No production customer data or Supabase schema was modified for this update.

Third-party availability can change. Waste2Worth may require normal browser verification; site access restrictions are controlled by that host. No claim is made that all functionality inside these external projects was audited. Safari/Firefox and physical-device testing were not performed. The HS Nexora runtime remains the existing protected workspace preview, not a new public-domain deployment.
