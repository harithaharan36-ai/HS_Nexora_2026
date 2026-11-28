> **Latest theme update:** Dark/light on-off switch beside header Order Now; original dark default, warm-white/gold light mode and remembered browser preference across homepage/order/admin. Form values, artwork and backend remain intact. Build, 65 Node tests and 77 browser tests passed. See `LIGHT-DARK-MODE-UPDATE.md`.

> **Latest correction:** Positive Vibe is now under Creative Designs (and All), not Websites. AI Video Generation now shows Learn more + Order Now like the other service cards; Request a Demo remains inside its details. Build, 65 unit tests and 68 browser tests passed. See `CREATIVE-AI-CONTROLS-UPDATE.md`.

> **Latest service/social update:** Added one AI Video Generation service with cinematic thumbnail and Request a Demo preselection; both social groups now use YouTube, WhatsApp and LinkedIn with the supplied direct links. Existing demo and full order/Supabase flows are unchanged. Verification: 65 Node tests + 67 full browser tests passed; final responsive checks and offline HTML also passed. See `AI-VIDEO-SOCIAL-UPDATE.md`.

# HS Nexora — Portfolio + Customer Order Studio + Protected Admin

A complete source project with three separate website experiences on the same origin:

| Route | Experience |
|---|---|
| `/` | Your preserved black-and-gold portfolio and original HS Nexora logo |
| `/order` | Dedicated customer order website: all seven sections vertically on one long page |
| `/admin` | Protected studio dashboard, using Supabase Auth and an explicit admin allow-list |

**Current cloud status (27 November 2026):** connected to the owner's selected Supabase project, `mhkwrygizsqbckyozdxc`. The project was restored, order tables/RLS/private storage were created, and an actual browser-submitted QA order with a private image was saved, read back and removed after verification. The running workspace has server-only credentials. The exported ZIP deliberately does not contain them; configure your host environment when deploying. No fake storage or local order fallback exists. **Admin bootstrap is still required** for `/admin`; no owner login was invented. See `VERIFICATION.md` for executed results and limits.


**Portfolio update:** The newly supplied Harisuba Burger Shop, JH, HS Coffee Shop and Hari Suba logo artworks have been added to Logos and All. Logos now contains these four plus Aureum (5 cards). Life Beyond the Class Room has been removed and replaced by the supplied Food Shop, Coffee Shop and Burger Shop posters; Posters now contains 7 cards. The four uploaded logo photos have been removed from Logos and All at the owner’s request. The original Aureum project is retained alongside the newly supplied logos, and the HS Nexora brand logo is unchanged. Thambi Sorry has been added as a separate live project under Creative Designs (now 3 cards), using an actual local screenshot and the exact GitHub Pages URL. See `THAMBI-SORRY-UPDATE.md`. The UI/UX filter and its FORM project have been removed as requested. Websites now includes Bloom plus HS Web Studio, Positive Vibe, Waste2Worth and AI Web Project. All shows twenty projects, including four supplied posters added after the website update. The four live cards open the exact owner-provided URLs in new tabs. Three have actual homepage screenshots; Waste2Worth has a labelled illustrated thumbnail because its security-verification screen blocked automated screenshot capture. See `PORTFOLIO-UPDATE.md` for exact URLs, external checks and preservation details.

**Vercel deployment fix:** Node is pinned to **22.x**. `better-sqlite3` is removed after migrating the available legacy inquiry data to Supabase. Inquiries, order form sessions, orders and private references now use Supabase; production needs no persistent local disk. `vercel.json` and `api/index.js` provide serverless API routing, while `/order` and `/admin` retain SPA refresh support. See **`VERCEL-DEPLOYMENT-FIX.md`** before deploying.

**Free demo update:** The homepage Contact section now uses the simplified Request a Free Demo form and opens WhatsApp directly. It makes no API/database requests. The full Customer Order Form and its Supabase integration are unchanged. See `FREE-DEMO-FORM-UPDATE.md`.

## Stack

React, JavaScript, Vite, Framer Motion, Lucide, **Tailwind CSS v4** (prefixed utilities without Preflight, to preserve the portfolio), detailed custom CSS, Express, Zod, Supabase Postgres/Auth/private Storage. All persistent production data is stored in Supabase. No SQLite dependency or runtime fallback remains.

## Start locally

Use **Node.js 22.x** (also pinned in `.nvmrc` and `.node-version`) and npm:

```bash
npm ci
cp .env.example .env
npm run dev
```

Open `http://localhost:3000`. All three routes work from the same server. The order interface and colour/font tools work without cloud credentials; submitting an order and signing into admin require the Supabase setup below.

## Supabase setup — already applied here; required on a new deployment

### 1. Use your own Supabase project

The current workspace uses the owner's selected general project, `mhkwrygizsqbckyozdxc`. For a different deployment, select your own project. Do not place secrets in frontend source or paste service keys into chat. Follow the secure environment setup on your hosting provider.

### 2. Run the migration

**Already applied to the selected project. Do not run this one-time migration again there.** For a new empty project only, run **`supabase/001_orders.sql` once** in the SQL editor. It creates:

- `public.orders`: all requested columns, complete project details, exact colour roles, font mode, file metadata, references and unique client request ID.
- `public.admin_users`: allow-listed Supabase Auth user IDs.
- Row-level security policies and restricted grants.
- A **private** Storage bucket named `order-references`.
- A restricted `is_hs_admin()` helper for RLS.

The migration is a one-time migration, not an endlessly re-runnable script: policy names are created once. Review it before execution, and keep production schema changes in your normal migration history.

### 3. Set server-only environment variables

Copy `.env.example` to `.env` locally, or set these through your host's private environment controls:

```dotenv
SUPABASE_URL=
SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
ADMIN_SESSION_SECRET=
```

Use your actual project URL, its anon or publishable key (in `SUPABASE_ANON_KEY`), and its secret service-role key from Supabase's project settings. `ADMIN_SESSION_SECRET` must be at least 32 random characters. Generate one with:

```bash
openssl rand -hex 32
```

Never prefix private credentials with `VITE_`. No Supabase private key is used in browser code. Restart the Node server after setting environment variables. The public configuration endpoint reports **whether credentials are configured**, not proof that migrations, network access or every cloud permission work; the save must still succeed before any success screen appears.

### 4. Create your admin account

1. In Supabase **Authentication → Users**, create the authorized studio user with a strong password and confirmed email.
2. Add that existing user's ID to the allow-list. For convenience, replace the email in the following owner-run SQL with your real admin email:

```sql
insert into public.admin_users(user_id)
select id from auth.users
where lower(email) = lower('REPLACE_WITH_YOUR_ADMIN_EMAIL')
on conflict(user_id) do nothing;
```

3. Sign in at `/admin`.

There is no public signup, hardcoded admin, default password or email-only authorization shortcut. A valid Supabase login **and** an allow-listed user ID are required on every protected request. Removing the row immediately removes admin API access on subsequent requests. Password resets are managed by the project owner through Supabase Authentication.

### 5. Check the configuration, then run a live acceptance test

Run `npm run cloud:check` after setting your environment. It checks required order columns, the private bucket, the admin allow-list and an anonymous-read probe without creating test orders. Missing customer-order configuration or failed customer checks return a non-zero exit code. An empty admin allow-list produces a warning but does not disable customer orders. Use `npm run cloud:check -- --require-admin` to require admin bootstrap too.

After configuring your own project:

- Submit a clearly labeled test order with a small reference image.
- Confirm the row and all exact HEX values in `public.orders`.
- Confirm the object is in the private `order-references` bucket.
- Verify WhatsApp opens a draft for **+91 9487315766** with the saved order ID.
- Sign into `/admin`, open that order, preview/download the reference, change status and confirm persistence after reloading.
- Verify a signed-out/non-admin session cannot list orders or read references.
- Remove the test data using authorized project tools after verification.

The real customer save/readback, private image round-trip, signed download, anonymous-access rejection and save-first WhatsApp navigation were executed successfully in this workspace. A real owner admin login remains untested until you create your own authorized account. To repeat the opt-in synthetic test (creates exactly one labelled QA order and removes its artifacts):

```bash
RUN_LIVE_ORDER_CHECK=yes node tests/live-order-check.mjs
```

The script intercepts the WhatsApp destination instead of sending a message. Normal unit/browser tests still use explicitly isolated test doubles for deterministic failure/admin paths.

## Customer order website

**Blank-state update:** every new customer brief starts at **0/7** with no preset palette, colour, font, design choice, theme or budget. Progress uses actual section validation, falls when required answers are removed, and reaches 7/7 only after all seven sections are valid. Review is always available; final submission additionally requires customer confirmation. Optional fields remain blank and are saved without invented preferences. All library choices/previews remain available. See `BLANK-FORM-UPDATE.md` for the exact completion rules and executed tests.

All seven sections are mounted vertically on **one page**, not a question-by-question wizard:

1. **Customer details:** required name, email, WhatsApp; optional country.
2. **Select service:** seven selectable service cards.
3. **Project details:** project name/purpose/description, target audience, conditional website type/pages, surprise occasions, story types and service-specific questions.
4. **Advanced colour discovery studio.**
5. **Typography selection.**
6. **Design preferences:** multi-select design personality, background style, layout, animation, theme and references.
7. **Additional requirements:** instructions, private reference uploads, links, preferred delivery date and the requested INR budget choices.

A complete editable summary follows, then confirmation and **SUBMIT MY ORDER**. Edit links scroll back to the relevant section without losing selections. The sidebar/mobile jump selector is navigation only; no section is hidden behind a wizard step.

### Colour studio

- **272 named individual colours**, with unique six-digit HEX values, across all 17 requested categories.
- **60 named, four-shade palettes**, with categories, exact HEX codes and selected indicators.
- Name/HEX searching, category filtering and load-more browsing to keep the large library usable.
- Four custom roles: primary, secondary, background, accent.
- Native colour picker plus custom HEX entry for every slot.
- Named combinations saved **on the customer's device only**, with use/delete actions. Only the selected combination is included in the submitted order.
- Six HSL-based suggestion systems: monochromatic, analogous, complementary, split complementary, triadic, neutral + accent.
- Independently selected heading/button colours, preferred colour families and colour-reference uploads.
- A live miniature colour-role preview.

The database stores the selected palette object, a four-code array, four dedicated role columns, plus heading/button colours and other preferences in `colour_preferences`. Metallic-inspired entries are **flat HEX inspirations**, not a claim that a single HEX value creates a physical metallic material. Harmony suggestions are starting points; final design contrast/accessibility must be evaluated for the actual content.

### Typography

**19 locally bundled font families**, including all 12 requested examples, organized under nine categories. Samples render in their actual locally served fonts. Customers can choose one, two or three-font mode with heading/body/highlight roles. One-font mode normalizes heading and body to the same font before saving; highlight is omitted unless three-font mode is chosen. All bundled font licenses are under `public/fonts/order/` (Manrope license is in `public/fonts/OFL.txt`). No runtime font CDN is required.

### Files

- JPG, PNG, WebP and PDF.
- Up to **8 total files**, **5 MB per file**, **20 MB total** across all upload groups.
- Grouped as reference images, inspiration designs, colour references or design references.
- Client previews/removal, server size/type/magic-byte validation.
- Files upload only during submission, through the server, into private Supabase Storage.
- Randomized object names scoped to the generated order ID.
- Database/file errors produce real errors, not success. Uploaded objects are cleaned up if insertion fails (cleanup failures are logged for owner follow-up).
- Admin previews/downloads require authentication and use **60-second signed URLs**.
- Filenames appear in the WhatsApp message; private files are **not automatically attached** or turned into public links.

For a higher-risk public launch, add file malware scanning and edge abuse protection. Content signature checks do not replace antivirus scanning.

## Exact save-first WhatsApp flow

Destination: **`919487315766`** via the official **`https://wa.me/919487315766?text=...`** URL.

1. Client and server validate the complete brief and confirmation.
2. A collision-resistant unique order ID is generated on the server (for example `HSN-20261127-D1868F9C17`); the database enforces a primary key and unique client request UUID.
3. References upload to private storage, then the **complete order is inserted into Supabase** with status `Pending`.
4. Only after Supabase returns a saved row and timestamp does the server create the complete order message and encoded click-to-chat URL.
5. A reserved browser tab navigates to WhatsApp **only after the save is confirmed**. A blank waiting tab may be opened during the initiating click to avoid browser popup blockers; it is closed on failure.
6. The customer reviews the draft and must press **Send** in WhatsApp.

There is **no automatic WhatsApp delivery claim** and no unofficial WhatsApp gateway. No WhatsApp API secret is needed for click-to-chat. A manual open button, full-message copy and downloadable brief are provided if popups are blocked. Very detailed briefs can exceed practical URL limits in some WhatsApp/browser clients; the receipt warns about long messages and offers copy/paste into the official studio chat. The complete brief remains in the database.

The message includes customer/country/service/project information, all four HEX roles plus heading/button colours, font preferences, all design choices, instructions, budget/date, reference URLs, private-file names, order ID and database-generated order date. It identifies the request as a brief, not a confirmed quote, payment or promised deadline.

## Protected admin dashboard

- Supabase password authentication with server-side admin allow-list verification.
- Access/refresh tokens are encrypted with AES-256-GCM into an **HttpOnly, SameSite=Strict** cookie, secure on HTTPS.
- No access token or service-role key in localStorage or frontend JavaScript.
- List orders, open full briefs, inspect palette/HEX/font/design/project information.
- Search name, email, project or order ID.
- Filter by service and status; sort by submission date; server-side pagination.
- Update status: Pending, Reviewed, In Progress, Completed, Cancelled.
- Open authenticated private references with expiring access.
- Contact the customer using a correctly encoded WhatsApp link.
- Empty states and network/authentication failures remain honest—no invented customer records.

`SUPABASE_SERVICE_ROLE_KEY` bypasses RLS by design and is **server-only**. Every admin API route verifies the session and membership before using it. Anonymous Supabase clients have no orders table access; authenticated users are restricted by RLS to authorized admins, with direct updates limited to the status column. The backend separately applies the same authorization checks.

## Existing portfolio preservation

Your original portfolio design, sections, logo, animation system, project concepts, service dialogs, filters remain in place. Inquiry persistence is now Supabase-based, with the same save-first WhatsApp handoff described below. Order-system changes are limited to functional order entry points and small scoped styles for the new service/special actions. The existing one-shot logo physics entrance is preserved unchanged. The provided studio WhatsApp number remains the official social destination. Other social profiles remain honest placeholders until you provide them.

- `src/App.jsx`: original portfolio.
- `src/styles.css`: original portfolio styling, preserved.
- `src/App.jsx`: all order actions navigate directly to `/order`, including mobile navigation, five service cards, hero, Special Creations, services footer and final CTA.
- `public/brand/original-logo.png`: original upload, unchanged.
- Optimized emblem/lockup derivatives are original-logo extracts, not redesigned branding.
- Portfolio concepts stay labeled as demos, not real clients.

### Free demo requests and historical inquiries

The homepage has exactly four required details (name, email, WhatsApp and service), a required 20–5000-character project description with live counter, and mandatory unchecked WhatsApp-sharing consent. Request My Free Demo remains disabled until all values validate and consent is checked.

Submission opens the complete encoded message directly at `https://wa.me/919487315766?text=...`. The customer must press **Send in WhatsApp**. No inquiry API, token, retry-connection flow, Supabase write or order save is performed by this demo form. A blocked-popup fallback link retains the input, without claiming delivery or saving. It also works from the standalone HTML file.

Historical inquiry records remain private in the separate Supabase `inquiries` table and are not deleted by this update. Their owner-side export tools and legacy API remain available for preservation; the new demo form does not call those endpoints. `/order` remains the separate full, Supabase-backed customer order flow. See `FREE-DEMO-FORM-UPDATE.md` for exact scope and tests.

```bash
npm run inquiries:export
# or
npm run inquiries:export -- ./data/private-export.csv
```

The private CSV is an owner-side operation, never a public admin endpoint. Keep owner exports and any retained legacy migration backups private and backed up. The `data/` directory is never statically served.

## Deploy

```bash
npm ci
npm run build
npm start
```

On Vercel, use Node 22.x, the Vite framework, `npm ci`, `npm run build`, and output directory `dist`; the committed configuration also deploys the Express API as a Node function. Set all four private server variables from `.env.example` in Vercel settings, then redeploy. On a conventional HTTPS Node host, `npm start` serves the optimized app, all three frontend routes and both APIs on `PORT` (default 3000). **No persistent local filesystem is required on either host.**

Docker configuration is also included:

```bash
cp .env.example .env
# Set your real private settings.
docker compose up --build -d
```

No persistent Docker volume is required; inquiry and order persistence is remote in Supabase. The Docker image includes the server and shared order-validation modules. Docker configuration is supplied but was not executed in this workspace.

### Hosting and security notes

- HTTPS is required for a public deployment. Session cookie security follows the trusted HTTPS request scheme.
- The server trusts **one reverse proxy hop**; adjust `app.set('trust proxy', 1)` in `server/app.js` for your actual infrastructure. For direct Node exposure without a reverse proxy, use `false`.
- Form tokens are stored as hashes in Supabase and survive function-instance changes; order tokens are atomically bound to a request ID. Express rate limits are best-effort per warm instance, not a distributed security boundary. Configure Vercel Firewall/WAF or a shared edge limiter for a public multi-instance launch.
- Public order submissions: expiring random form token, minimum form age, IP binding, rate limiting, honeypot, validation and request limits.
- Retrying the same request ID, including after renewing its form session, returns the saved result, rather than inserting a duplicate. The unique database request ID is a further duplicate guard. Keep the page open if a connection times out; do not submit multiple new briefs to work around an outage.
- Private routes use same-site/origin checks, HttpOnly cookies and per-request authorization.
- Secrets are never included in downloadable project files or frontend bundles. `.env` is excluded.
- Choose retention/deletion, encryption, backup and privacy policies for real customer data. Data sent via WhatsApp is subject to WhatsApp's handling; the form explains the manual sharing step.
- Add your public domain/canonical/social-sharing metadata, legal policies, edge anti-abuse protection and official social links before launch.

## Project map

```text
src/App.jsx                      Preserved portfolio
src/config.js                    Internal order destination + official social settings
src/main.jsx                     Lazy route separation for /, /order, /admin
src/order/OrderPage.jsx           Seven-section form, validation, summary, submit/receipt
src/order/ColourStudio.jsx        Colour library, palettes, builder and harmony suggestions
src/order/FontStudio.jsx          Actual-font previews and font-role selection
src/order/OrderSummary.jsx        Complete editable/read-only summary
src/order/OrderUI.jsx             Reusable brand, fields, choices, uploads and layout
src/order/order.css               Dedicated responsive order/admin design
src/order/tailwind.css            Prefixed Tailwind utilities, no global reset
src/admin/AdminPage.jsx           Protected login and order dashboard
shared/order-options.js           Shared services, preferences, font list and statuses
shared/colours.js                 272 colours, 60 palettes, harmony algorithms
shared/order-validation.js        Shared Zod schema and normalization
shared/whatsapp.js                Complete message generation and safe official URLs
server/orders.js                 Supabase order/upload/admin/session API
server/app.js                    Existing inquiry API + order router
supabase/001_orders.sql           Tables, constraints, RLS and private bucket
.env.example                     Empty environment template; no credentials
```

## Tests and verification

```bash
npm test                         # Node API/validation/message tests
npm run test:browser              # Chromium tests; start the server first
npm run build
npm audit --omit=dev
```

Install test browsers on a fresh machine with `npx playwright install --with-deps chromium`.

The order API tests inject **mock Supabase clients**, explicitly under `tests/`, to verify save ordering, data completeness, cleanup/failure behavior, private storage handling, encoded WhatsApp messages, encrypted admin sessions and authorization. Browser tests of configured successful cloud/admin flows use explicitly mocked network responses. There is no test bypass in the runtime app. A separate opt-in live test has verified real cloud persistence, private references, deployed anonymous-access protections and encoded WhatsApp navigation after database confirmation. Real owner admin login and actual WhatsApp sending remain owner acceptance checks.

See **`VERIFICATION.md`** for the final executed checks and limitations.
