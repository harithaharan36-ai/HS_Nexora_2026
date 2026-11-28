# Supplied posters and homepage inquiry update

Completed 27 November 2026. Existing black/gold portfolio, logo, hero animation, navigation, live websites, original concepts and dedicated order studio retained.

## Four supplied posters

Added under Posters and All, without removing Solstice:

- Life Beyond the Class Room
- Prompt to Prototype
- Electro Enigma
- IEEE Inaugural Event 2026

All now contains 14 projects; Posters contains 5. Websites remains 5; Logos 1; UI/UX 1; Creative Designs 2.

Card thumbnails are optimized local WebP images with `object-fit: contain` so no artwork is cropped. Each opens the existing accessible preview dialog with the full-resolution 1024 × 1536 original and an Open full-size poster link. Original full-size file bytes are unchanged from the supplied uploads; SHA-256 assertions cover all four. Supplied posters are labelled POSTER DESIGN, not fictional demo concepts. Other original concepts retain their demo disclosures.

## Consent and submission

Exact consent sentence:

> I agree to have my details stored to respond to this inquiry.

Submit Inquiry is rendered only while the checkbox is checked. Unchecking removes it. Client and server validation still require consent.

Submission flow:

1. Validate the customer's name, email, optional WhatsApp, service, project details and consent. Existing token, spam and rate-limit protections remain active.
2. Save the inquiry to the existing SQLite database.
3. Only after the insert succeeds, return a stored confirmation, receipt and encoded `https://wa.me/919487315766?text=...` URL.
4. Open the WhatsApp draft in a new tab. It includes the real reference, name, email, customer WhatsApp (or Not provided), chosen service and complete project description.
5. The customer reviews the draft and presses **Send in WhatsApp**. Opening the draft does not automatically deliver a message.

The receipt includes a manual Open WhatsApp draft link for popup blocking, with no second save needed. Failed or unconfirmed saves never open WhatsApp or show a saved receipt, and retain the customer's inputs. Timeout messaging explicitly says no confirmation was received; a timed-out request may have reached the server, so it is not described as definitely unsaved.

The homepage inquiry API remains SQLite-based. No Supabase schema changes, cloud writes or order/admin integration changes were made for this update. Optional inquiry email/webhook status remains honestly disclosed; WhatsApp delivery is never asserted.

## Verification

- `npm run build`: passed (only existing upstream Zod annotation warnings).
- `npm test`: **47 passed**.
- Full Chromium Playwright regression: **54 passed**, including existing logo/hero, blank order, order/admin, live-portfolio and accessibility tests.
- **101 deterministic tests passed total**.
- `npm audit --omit=dev`: **0 vulnerabilities**.
- New tests check complete Unicode/special-character message encoding against the actual saved row, correct destination, optional WhatsApp, consent/database failure, original-file hashes, all four image dialogs, responsive widths 320/390/768/1024/1440, exact consent/button gating, response-before-WhatsApp ordering, blocked-popup fallback and input retention after network/storage/unconfirmed-save failures.
- Regression browser inquiries used disposable SQLite storage, separate from customer data. Full original image previews, desktop posters and inquiry form were visually reviewed.

No real WhatsApp message was sent. Physical-device/app handoff, Safari/Firefox and public deployment are not claimed. An actual customer must press Send. Package excludes secrets, environment credentials, customer databases, dependencies and test traces.

## Follow-up visibility check

After the owner reported missing posters, the actual running production page was rechecked in Chromium. The four uploaded posters are now the first four cards under Posters, followed by the retained Solstice concept. All four thumbnails decode successfully and their original-image dialogs pass the browser checks. The previous entry HTML had a one-hour public cache; it now uses `Cache-Control: no-store` on both static HTML and SPA fallback responses so an older cached release is not reused on subsequent loads. This is a potential stale-page cause, not a claim about which page the owner viewed. Rebuilt and restarted the production preview; reran all 10 focused portfolio/poster/inquiry browser tests successfully. Verified a fresh page responds with no-store and exactly five final Posters cards.


## UI/UX removal

At the owner’s request, removed the UI/UX portfolio filter and its FORM project. All now contains 13 cards; Websites 5, Posters 5, Logos 1 and Creative Designs 2 remain unchanged. Production build, 47 Node tests and 10 focused portfolio/poster/inquiry browser tests passed after this change.
