> **Latest correction:** Positive Vibe is now under Creative Designs (and All), not Websites. AI Video Generation now shows Learn more + Order Now like the other service cards; Request a Demo remains inside its details. Build, 65 unit tests and 68 browser tests passed. See `CREATIVE-AI-CONTROLS-UPDATE.md`.

# AI Video Generation and footer social links

## Added service

A single AI Video Generation entry is appended to the original five services. It uses the existing card component, gold hover/tilt behavior, typography and height, with an embedded local cinematic black-and-gold thumbnail. Six cards share an even responsive grid; the obsolete odd-card centering rule is overridden. The thumbnail is newly AI-generated illustrative service artwork, not a portfolio video or client result.

The card includes a short description and a Request a Demo action. Its existing Learn More card interaction opens a detail dialog containing the exact requested description and all six requested features. The dialog also offers Request a Demo.

Both demo actions call the existing inquiry-navigation helper, scroll to the existing Contact form, focus the name field and select AI Video Generation. Other form values and consent are preserved. AI Video Generation was already one of the eight demo options and has not been duplicated. The existing direct WhatsApp message builder includes the selected service without any changes to validation, consent or submission logic. The customer still needs to press Send in WhatsApp.

The shared service list also exposes the new service through the existing navigation service menu and footer service list. No existing service was removed or edited. No order options, full-order code, database schema or Supabase integration were modified.

## Social links

Both existing circular social icon groups now contain exactly these three links, in this order:

| Brand | Accessible label and native hover tooltip | Destination |
|---|---|---|
| YouTube | Visit our YouTube Channel | https://www.youtube.com/@HS_Nexora |
| WhatsApp | Chat with us on WhatsApp | https://wa.me/919487315766 |
| LinkedIn | Connect on LinkedIn | https://www.linkedin.com/in/haritha-h-1b144537b/ |

These are real anchor links with new-tab targets and `noopener noreferrer`, so mobile devices can hand the WhatsApp URL to the installed app or use the web fallback. Recognizable brand SVG marks replace generic symbols. They inherit the existing gold color, circular borders, dimensions and hover styling. The Contact decorative golden arrow and “Let’s stay inspired.” text remain intact. Instagram was removed from both groups and the public social configuration. Bootstrap Icons brand paths are bundled locally, with MIT attribution in SOCIAL-ICONS-LICENSE.txt; no icon CDN is required.

## Verification

- Node 22 production build succeeded.
- All 65 Node tests passed.
- All 67 full Chromium browser tests passed, including four new AI/social tests and existing order, admin, demo, portfolio, hero and automated WCAG A/AA regressions.
- After adjusting the final mobile even-row rule, all 18 focused AI/social and general-site browser tests passed again, including automated accessibility and responsive checks.
- Checked widths 320, 390, 600, 768, 1024 and 1440: no horizontal overflow or overlapping cards; demo button stays inside the card.
- Exact service description/features, one additional card, loaded thumbnail, one existing form/dropdown, field preservation, preselection, exact WhatsApp recipient/service message and zero demo API requests verified.
- All six social links across both groups were actually clicked in Chromium; new-tab destinations were intercepted and matched the exact supplied URLs. This tests navigation without requiring login or claiming a message was sent. Instagram is absent from both groups.
- Standalone HTML rebuilt and browser-tested from disk: six services, embedded thumbnail, demo preselection, three social links, even mobile rows and no external asset/API requests.
- Baseline hash audit: all existing server/API/Supabase, full order/admin, demo component/shared logic, original public assets and brand files remain unchanged. Only App, service data, public social config and appended scoped styles changed among existing runtime sources, plus new icon/thumbnail assets.

No live Vercel deployment, external profile ownership verification, WhatsApp delivery or physical-device testing is claimed. Existing production deployment configuration is preserved; no database operations were needed.
