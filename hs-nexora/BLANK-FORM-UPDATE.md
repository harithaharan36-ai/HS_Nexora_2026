# Order form: blank selections and real completion

## Customer-facing behavior

- New orders start at **0/7**. Every customer field, preference value, checkbox and saved-order choice starts blank/unselected.
- No palette, individual colour, font combination/font, design style, background, layout, animation, theme or budget is assigned automatically.
- Colour/font libraries, filter tabs and navigation still work. Browsing a library/filter is not an order preference and does not complete a section.
- Native colour controls have neutral empty swatches and empty HEX text. A native picker needs an internal browser seed, but that seed is never copied to order state without a customer change. HEX text and library selection remain available for explicit choices.
- Palette cards/saved palettes apply the four roles the customer explicitly chooses. Choosing a palette does **not** fill optional heading/button colours. Those stay empty unless selected separately.
- Colour-harmony suggestions appear after an explicit seed/colour choice; no suggestion is applied automatically.
- Font libraries retain all 19 previews. The customer first chooses one/two/three fonts, then explicitly selects the font roles. “One font throughout” deliberately reuses that chosen font for body text; no library font is supplied by default.
- Text placeholders and decorative previews are not form values. Optional text, URLs, date, uploads and extra colour preferences can remain empty.
- Device-saved palettes remain available, but are not restored as the current order's selection on a new page load.

## Progress and validation

One shared validation model computes section completion. No section is hard-coded as complete.

| Section | Completion requirement |
|---|---|
| Customer | Valid full name, email and WhatsApp number; country optional |
| Service | Explicit valid service selection |
| Project | Title, purpose and sufficiently detailed description; service-dependent required type/occasion/story choice |
| Colours | All four valid HEX roles and the selected palette/custom approach |
| Typography | Explicit font-count choice and all roles required by that choice |
| Design | At least one style plus background, layout, animation and theme choices |
| Additional | Explicit budget selection (existing required field); other inputs optional |

If an optional field is entered with an invalid value, it must be corrected or cleared. Removing a required answer immediately lowers progress. Invalid or partial HEX entries invalidate the current role instead of silently retaining an earlier colour; an optional HEX entry must also be valid or cleared.

Review & Submit stays available throughout. All seven editable summaries remain in place. Missing required items are highlighted; optional blanks say “Not specified” rather than fabricated preferences. Submit is disabled until all required data is valid **and** the customer checks confirmation. Server validation remains mandatory even if a client bypasses the button.

## Preservation

The existing seven-section composition, premium visual identity, palettes/colours/fonts/features, Supabase tables, private storage, order IDs, duplicate protection, save-first WhatsApp handoff and upload behavior are preserved. No database migration was needed.

SHA-256 comparison against the pre-change manifest confirmed the portfolio `App.jsx`, portfolio `styles.css`, logo files, hero physics source, `server/orders.js` and SQL migration are byte-unchanged. Changes are restricted to order UI/state/validation/message blank handling and associated tests/documentation.

## Executed checks

- Production build passed.
- **42 Node tests + 44 Chromium tests = 86 passed.**
- New checks cover fresh blank state, 0→7 progression, partial/invalid inputs, conditional requirements, clearing answers, optional empty persistence, disabled submission, mobile review/edit navigation and no auto-restored palette.
- Existing portfolio, hero, admin, order routing, colour/font tools, accessibility scans, upload/failure/duplicate and WhatsApp fallback tests passed.
- Additional real Supabase browser test passed with order **HSN-20261127-FE6C4458E6**, then removed that labelled QA order and its uploaded image. Actual selections were read back; optional heading/button colours remained empty. Private image access and save-before-WhatsApp navigation still passed.
- WhatsApp destination was intercepted in the test browser; no message was sent.
- `npm audit --omit=dev --audit-level=high`: zero reported vulnerabilities.

The runtime remains a protected workspace preview, not a public-domain deployment. Existing owner admin bootstrap requirements and cross-browser/device test limitations are unchanged.
