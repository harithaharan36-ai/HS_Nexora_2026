> **Latest theme update:** Dark/light on-off switch beside header Order Now; original dark default, warm-white/gold light mode and remembered browser preference across homepage/order/admin. Form values, artwork and backend remain intact. Build, 65 Node tests and 77 browser tests passed. See `LIGHT-DARK-MODE-UPDATE.md`.

> **Latest correction:** Positive Vibe is now under Creative Designs (and All), not Websites. AI Video Generation now shows Learn more + Order Now like the other service cards; Request a Demo remains inside its details. Build, 65 unit tests and 68 browser tests passed. See `CREATIVE-AI-CONTROLS-UPDATE.md`.

> **Latest service/social update:** Added one AI Video Generation service with cinematic thumbnail and Request a Demo preselection; both social groups now use YouTube, WhatsApp and LinkedIn with the supplied direct links. Existing demo and full order/Supabase flows are unchanged. Verification: 65 Node tests + 67 full browser tests passed; final responsive checks and offline HTML also passed. See `AI-VIDEO-SOCIAL-UPDATE.md`.

> **Latest Contact update:** The homepage is now a client-only Request a Free Demo form: four required details, one 20–5000-character description, mandatory WhatsApp-sharing consent, validation-disabled submit and a direct encoded WhatsApp draft to +91 9487315766. No demo API/Supabase call or save occurs. Historical inquiry data is preserved. The full Customer Order Form and Supabase integration are unchanged. Latest checks: 65 Node tests + 63 full browser tests = 128 passing tests; offline HTML verification and eight final focused demo tests also passed. See `FREE-DEMO-FORM-UPDATE.md`. This supersedes earlier saved-homepage-inquiry behavior described below.

> **Latest Logos addition:** Added the supplied Harisuba Burger Shop, JH, HS Coffee Shop and Hari Suba artworks as four separate Logos projects, retaining Aureum. Current counts: All 20, Websites 5, Posters 7, Logos 5, Creative Designs 3. Latest Node 22 build, 59 Node tests and 16 focused browser tests passed. Running preview and standalone HTML both verified. All earlier removed logo photos remain absent.

> **Latest poster replacement:** Removed Life Beyond the Class Room and added the supplied Food Shop, Coffee Shop and Burger Shop posters. Current counts: All 16, Websites 5, Posters 7, Logos 1, Creative Designs 3. Node 22 build, 58 Node tests and 16 focused browser tests passed. Both running preview and standalone HTML were checked for the removed card and all three full-size original images.

> **Latest portfolio change:** Removed the four uploaded logo-photo projects and their packaged image assets at the owner’s request. Logos now contains only Aureum, and All contains 14 projects. The HS Nexora brand logo, other categories and Vercel/Supabase fixes remain unchanged. Latest checks: Node 22 build, 58 Node tests and 16 focused browser tests passed; standalone HTML removal verified separately. Earlier full-suite results below refer to their recorded verification run.

# HS Nexora — final order-system verification

Verified 27 November 2026 against the optimized Express website in Chromium. This report supersedes earlier disconnected-cloud reports.

## Vercel / Node 22 persistence update

This later update supersedes all historical SQLite and persistent-disk instructions below or in older update notes. Pinned Node **22.x**, removed `better-sqlite3` after auditing every import and migrating the one available legacy inquiry with verified field-for-field readback. Existing orders, references, Auth and admin policies are retained. New server-only inquiry/session tables use RLS. Added a Vercel Node handler, SPA rewrites and direct-to-private-storage transport for reference files. Clean `npm ci`, production build and all tests ran under actual **Node v22.23.5**. A real 5 MB private reference, order save/readback, idempotency and WhatsApp draft navigation passed and exact QA artifacts were deleted. A separate real two-instance inquiry save/readback/replay test passed. See `VERCEL-DEPLOYMENT-FIX.md`. Actual Vercel redeployment has not been performed because Vercel is not connected.

## Blank-state update

The new order form starts at 0/7 with empty preferences. Validation-backed progress increases/decreases with actual answers; required missing items are highlighted in the editable review, and submission is disabled until valid and confirmed. Optional values remain blank. See `BLANK-FORM-UPDATE.md` for implementation scope and completion rules. The latest real cloud test also confirmed optional heading/button colours remain empty after saving.

## Portfolio update

Four live website projects were added alongside Bloom. Websites has five cards. After the subsequent four-poster update, All now has fourteen cards, Logos has one, Creative Designs has three and Posters has five after the subsequent Thambi Sorry addition. The UI/UX filter and FORM project were subsequently removed at the owner’s request; the other filters are unchanged. Both live-card actions preserve exact URLs and open new tabs safely. Three target sites loaded actual content and supplied screenshots; Waste2Worth opened at the correct destination but presented an automated-browser security challenge, so its thumbnail is a labelled illustration. See `PORTFOLIO-UPDATE.md` for full scope and external-check limitations.

## Poster and inquiry update

Four owner-supplied posters now have uncropped local thumbnails and full-size original-image previews. Consent uses the exact requested sentence; Submit Inquiry exists only when checked. Confirmed inquiries open a WhatsApp draft to +91 9487315766, with a manual-Send explanation and a retry link. API tests verify complete Unicode/special-character encoding against stored rows, and no draft after rejected/failed saves. Browser tests verify save ordering, blocked-popup fallback, retained inputs on storage/network/unconfirmed-save failures, all four full-size previews and five responsive widths. The latest deterministic tests use explicit test-only persistence doubles; real cloud checks run separately; no customer WhatsApp message was sent. See `POSTER-INQUIRY-UPDATE.md`.

## Thambi Sorry addition

Added one live Creative Designs project without changing any previous project entry, runtime component or stylesheet. The thumbnail is an actual Chromium screenshot. Both real card actions opened the exact GitHub Pages URL successfully; All and Creative Designs include it, Websites does not. The external site currently has a missing teddy image (HTTP 404), retained faithfully in the screenshot. Responsive checks at five widths and the full 57-test browser regression passed. See `THAMBI-SORRY-UPDATE.md`.

## Supplied logo images

Added Elevate Identity, Global Nexus, Symmetra and Prestige Nexus under Logos and All, retaining Aureum and every previous project. Uploaded original bytes are preserved, thumbnails are uncropped and each opens a correctly labelled original-image dialog. Existing poster labels/dimensions remain intact. Responsive browser checks, original-byte hash tests and the complete 60-test browser regression passed. The single HTML export was rebuilt and independently checked from disk.

## Executed results

| Check | Result |
|---|---|
| Production build | Passed |
| Node/API/validation/hero tests | **65 passed** |
| Browser regression tests | **63 passed** in the final full regression run |
| Total deterministic automated tests | **128 passed** |
| Real Supabase browser acceptance test | **Passed separately**, not a mocked save |
| Read-only `npm run cloud:check` | Customer order checks passed; admin bootstrap warning is intentional |
| `npm audit --omit=dev --audit-level=high` | **0 reported vulnerabilities** |
| Original logo and hero physics implementation | Byte-identical to the pre-order-fix baseline |

The build emits two upstream Zod comment-annotation warnings but has no errors. Automated accessibility scans found no A/AA violations in the tested default portfolio, order and admin-login states; this is not full WCAG certification.

## Real database status

The owner selected **harithaharan36-ai's Project**, ref `mhkwrygizsqbckyozdxc`. It was inactive; restoration was requested and the service became usable. Inspection found no existing public tables or storage buckets. The `hs_nexora_customer_orders` migration created:

- `public.orders`, complete seven-section fields, unique request UUID, timestamps and status;
- `public.admin_users` and restricted admin membership helper;
- RLS and restricted table grants;
- private `order-references` storage bucket, 5 MB/file limit and allowed content types.

Server-only environment settings are configured in this workspace. No credentials are included in the ZIP or frontend bundle. The inquiry store is now a separate private Supabase table. Its API returns the encoded WhatsApp draft only after a confirmed insert; order/cloud code is unchanged by the poster/inquiry update.

## Real end-to-end evidence

Executed `RUN_LIVE_ORDER_CHECK=yes node tests/live-order-check.mjs` against the actual website and selected project.

Test order: **HSN-20261127-FE6C4458E6**. It was explicitly marked synthetic QA, then **deleted with its uploaded image after verification**. A subsequent database query confirmed zero matching QA orders remain.

Verified:

1. Direct `/order` navigation and refresh load the actual seven-section form.
2. Customer, service, project, exact custom four-role HEX palette, font roles, design choices, instructions, budget, date, reference URL and image save to real Supabase.
3. Values read back from the database exactly match the submitted selections.
4. Private image bytes round-trip correctly; the bucket is not public.
5. Anonymous reads and inserts are denied against the known saved order.
6. Anonymous/private and public-URL image downloads fail; a server-created 60-second signed URL succeeds.
7. Two synchronous submits produce only one POST. Retry returns the same saved order; one database row exists for its request UUID.
8. A real browser popup navigation targets `https://wa.me/919487315766?text=...` only after the successful save response.
9. Decoding `text` returns the complete saved-order message, including actual order ID, project text, HEX values and fonts.
10. Successful receipt remains on the website with a manual WhatsApp retry link.

**WhatsApp's destination was intercepted by the test browser. No WhatsApp message was sent.** Actual device/app handling and the customer pressing Send are not claimed.

## User's requested acceptance checks

| Test | Executed result |
|---|---|
| Navbar Order Now | Opens `/order` and real form |
| Hero Order Now | Opens `/order` and real form |
| All five service-card Order Now buttons | Open `/order`; existing services-footer entry also works |
| Special Creations / final CTA | Both open `/order` |
| Fill seven sections and submit | Live database write/readback passed |
| WhatsApp after saving | Official destination, complete encoded message and response-before-navigation ordering verified |
| Missing required fields | Relevant errors; first customer field focused/scrolled; no save |
| Direct refresh | Passed, with return-to-portfolio link |
| Mobile / desktop | Navigation, form controls, responsive layouts and mobile popup-blocked fallback tested |
| Database failure | Simulated API failure preserves every input/textarea/select value and checked state; no success or WhatsApp navigation |

## What was fixed

- All portfolio order actions are pinned to same-origin `/order`, not an optional external configuration/fallback.
- Added explicit service-card and Special Creations Order Now entry points without rebuilding existing sections.
- Supabase is now genuinely connected rather than merely scaffolded.
- Fixed an actual configured-startup failure on Node 20: Supabase requires a WebSocket transport even for REST-only usage. Added server-only `ws` transport and a constructor regression test.
- Added a synchronous submission guard and database recovery across new form sessions.
- Ambiguous insert responses reconcile with Supabase before deleting reference objects, so potentially saved references are not destroyed.
- WhatsApp summary follows requested labels and includes the thank-you line, complete saved fields and manual-Send explanation.

## Remaining owner actions and limits

- **Public deployment:** not performed. Use the running authenticated Arena live preview and `/order` route. The raw E2B preview hostname requires the platform traffic token and returned HTTP 403 to an unauthenticated external request; it is not a public production domain.
- **Admin account:** no owner email/account was supplied or invented. Create your real user in Supabase Authentication and add its existing UUID to `public.admin_users`. Until then `/admin` correctly denies access. Customers can submit without this bootstrap, and the owner can inspect orders in Supabase Table Editor.
- For deployment, set `SUPABASE_URL`, `SUPABASE_ANON_KEY` (publishable key supported), `SUPABASE_SERVICE_ROLE_KEY` and a strong `ADMIN_SESSION_SECRET` in the host's private settings. No persistent local disk is required; keep any offline legacy backups private. Never put the secret key in frontend or `VITE_` settings.
- The selected project's migration is already applied. Do not run the one-time policy-creating SQL again on that project.
- No real Supabase admin login, Safari/Firefox run, physical-device WhatsApp sending, Docker execution, public domain launch, backups or malware scanning is claimed.
- Security rate limits remain enabled. Form sessions now persist in Supabase; per-instance rate counters can still be exhausted by repeated test runs; the final clean regression run used a freshly started server, without weakening production limits.

No real customer data, private keys, local environment file or database file is included in the downloadable project.
