# Request a Free Demo — direct WhatsApp form

The existing Contact section is now a simple Request a Free Demo form. This update supersedes earlier homepage-inquiry/save-first instructions; those earlier behaviors no longer apply to the demo form. The separate full Customer Order Form is unchanged.

## UI and inputs

- Heading: **Experience Our Creativity Before You Choose!**
- Supporting text matches the owner's supplied wording.
- Four required detail fields only: Your Name, Email Address, WhatsApp Number and Service Required.
- Service options, in order: Website Development, Logo Design, Poster Design, Creative Design, Storytelling Website, Personalized Surprise Website, AI Video Generation, Other.
- One required, spacious project-description textarea, with the supplied placeholder, 20-character minimum, 5000-character maximum and a live counter.
- The exact requested WhatsApp-sharing consent sentence, unchecked on a fresh form.
- A prominent Request My Free Demo button is always visible but disabled until all fields validate and consent is manually checked. Clearing a required value or unchecking consent disables it again.
- Inline validation is shown on blur, or after an invalid programmatic submit. An invalid submit cannot open WhatsApp.
- Existing premium black/gold/white design and two-column layout retained; mobile form layout remains responsive. Added styles are scoped to this form.

## Direct WhatsApp behavior

Submission validates again and synchronously opens `https://wa.me/919487315766?text=...` in a new tab with `noopener,noreferrer`. The complete specified message is encoded with `encodeURIComponent`, including name, email, customer WhatsApp, selected service, the untruncated project description and consent statement.

The customer must review the draft and press **Send in WhatsApp**. The website never claims the request was sent, saved or received. A manual draft link remains available if the browser blocks or rejects the popup, and all entered details remain in the form. Editing a field clears the stale fallback link until a new draft is prepared.

The demo form has **no fetch calls, API requests, Supabase imports, form tokens, storage writes, receipt, database save, connection-error state or retry-connection button**. There are no extra Country/Project Name/Design Preference/Reference Link/Additional Information/Preferred Contact Time fields or hidden honeypot fields.

Legacy service-dialog entry points map to the new demo dropdown options without modifying the separate order service library.

## Preserved functionality and data

Source hashes confirm that the complete `src/order/`, `src/admin/`, `server/`, `api/`, `supabase/`, portfolio data/assets, brand artwork, Vercel configuration, Node 22 pin and dependency lock remain unchanged. The application outside the Contact section is unchanged, and original CSS is preserved with only form-scoped additions.

Historical Supabase inquiry records, private owner export tools and legacy inquiry API routes have been retained for data preservation; the new demo form does not call them. Demo requests are never written to `orders` or `inquiries`. No database migrations, record deletions or production configuration changes were made for this update.

The full `/order` customer flow still saves confirmed orders in Supabase, uses the private order-references bucket and existing admin authentication, and opens its own WhatsApp draft only after confirmation. This form update does not change that behavior.

## Verification

- Actual Node 22 production build passed; only existing upstream Zod comment warnings remain.
- **65 Node tests passed.**
- **63 full Chromium browser regression tests passed**, including full order/admin, blank order, hero/logo, portfolio, all filters, accessibility and the new demo form.
- **128 deterministic tests passed total.**
- Re-ran all eight focused demo browser checks after the final scoped consent-style adjustment: passed.
- Tested empty fields, malformed email and phone values, short/blank descriptions, 20/5000-character boundaries, unchecked consent, re-disabling on clearing, all eight service options, exact message format, complete Unicode/special-character encoding, exact recipient, safe new-tab navigation, blocked/throwing popups and input retention.
- Network-blocked tests assert zero API calls at load and submit. A real browser tab navigated to the exact WhatsApp URL with the external destination intercepted, so no WhatsApp message was sent.
- Responsive checks passed at 320, 390, 768, 1024 and 1440 px, with desktop two-column and mobile one-column contact layout and no horizontal overflow.
- Standalone single-HTML export rebuilt and verified from disk: demo validation and WhatsApp draft generation work without any external asset or API requests. Separate order/admin persistence still requires the existing backend.

No actual WhatsApp delivery, physical-device sending or public Vercel redeployment is claimed. The customer must press Send.

## Files changed

- `src/components/ContactForm.jsx`: replaced database-backed inquiry UI with the client-only demo form.
- `shared/demo-request.js`: new isolated validation, service mappings, message and URL helpers.
- `src/App.jsx`: Contact heading/supporting copy only.
- `src/styles.css`: small scoped form/consent/fallback-link styles only.
- New `tests/demo-request.test.js`, `tests/demo-request.spec.js`; updated obsolete contact tests while preserving poster and general-site coverage.
- README, verification report and this update note; rebuilt optimized frontend and standalone HTML.
