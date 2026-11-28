> **Subsequent demo-form change:** The homepage Contact section now opens WhatsApp directly and performs no API/Supabase save. The separate full Customer Order Form still uses the backend described here. Historical inquiries and owner export tools are preserved. See `FREE-DEMO-FORM-UPDATE.md` for the current homepage behavior.

# HS Nexora — Vercel deployment / Node 22 fix

## Result and root cause

The broad `>=20.19.0` engine allowed the reported Node 26 runtime. The installed native `better-sqlite3` release could not compile against that runtime's V8 APIs. The project is now pinned to **`22.x`**, and its SQLite dependency was removed **only after auditing its actual uses and migrating the available data**.

**Verified with real Node v22.23.5:** clean `npm ci`, production `npm run build`, 58 Node tests and 60 Chromium regression tests passed. `npm ls better-sqlite3` is empty; the dependency is absent from the regenerated lockfile. Production dependency audit reported zero vulnerabilities. Upstream Zod comment-annotation warnings remain harmless.

The local running preview is using Node 22 and Supabase. **No actual Vercel deployment or domain rollout is claimed.** Vercel is not connected to this conversation; upload/push this corrected project and redeploy after checking the private host environment settings below.

## SQLite audit and data preservation

| Original usage | Action |
|---|---|
| `package.json` / lockfile | Removed the native SQLite dependency and its orphaned transitive packages; lock regenerated under Node 22 |
| `server/app.js` | SQLite created/stored homepage inquiries; moved these operations to the private Supabase `inquiries` table |
| `server/export-inquiries.js` | Replaced SQLite reads with paginated Supabase reads; retained safe owner-side CSV export and spreadsheet-formula protection |
| `tests/api.test.js`, `tests/inquiry-whatsapp.test.js` | Removed temporary SQLite dependencies; explicit test-only persistence doubles now verify the same API behavior |
| Docker / Compose / `.env.example` | Removed database-path configuration, filesystem initialization and persistent-volume requirements |
| Orders / admin / references | Already used Supabase; never used SQLite. Preserved their existing tables, policies, authentication and private bucket |

The available local SQLite database contained **one inquiry**. A consistent private backup was made. Its reference, name, email, optional WhatsApp, service, complete description, original timestamp and notification status were imported and read back field-for-field. Re-running migration inserted zero additional rows and verified the same record. Source database files and backups were **not deleted** and are **not included in the ZIP or Vercel deployment**.

The existing Supabase order record and its reference metadata were compared against a private baseline and remained unchanged. No original order was deleted, rewritten or moved. The `orders` table, `admin_users`, existing Auth configuration and private `order-references` bucket/policies were not modified by the migration.

Only the database available in this workspace could be migrated. If a previous host has a separate SQLite database, quiesce submissions there, privately export that database and run the included migration before retiring that host. Do not discard an old database until readback verification and backups are complete.

### Included offline migration tools

These are owner-operated migration/export tools, **not production runtime dependencies**:

```bash
# Requires Python 3 only on the machine that reads the OLD SQLite file.
python3 scripts/export-legacy-inquiries.py /private/inquiries.sqlite /private/legacy-inquiries.json

# Requires Node 22 and private Supabase server credentials.
npm run inquiries:migrate -- /private/legacy-inquiries.json

# Optional ongoing owner-side CSV export, now reads Supabase.
npm run inquiries:export -- /private/inquiries.csv
```

The Python reader uses only the Python standard library, opens the source read-only and creates a mode-0600 private JSON file. The importer checks existing IDs before insertion, refuses to overwrite different data and confirms every imported field by readback. No SQLite Node package, Python installation or database file is required on Vercel.

## Supabase migration

`supabase/002_inquiries_serverless.sql` is additive and has already been applied to the selected project **`mhkwrygizsqbckyozdxc`**:

- `public.inquiries`: existing contact-form fields, a unique hashed submission-session reference, timestamps and notification status.
- `public.hs_nexora_form_sessions`: opaque token hashes, scope, hashed IP binding, creation/expiry times and an atomic order-request binding.
- RLS enabled; `anon` and `authenticated` have no table privileges; only server-side `service_role` operations are allowed. Anonymous access to both new tables was tested and denied.

For a different Supabase project, apply the original orders migration if needed and then migration 002. Do not rerun migration 001 on the already configured project. No original orders/Storage/Auth policies need replacing.

## Serverless behavior and preserved integrations

- `api/index.js` exports the Express handler without listening on a port or opening a file. `server/index.js` remains the conventional local/container server.
- `vercel.json` uses Vite, clean install/build commands, `dist` output, API rewrites and `/order` + `/admin` SPA fallbacks. The API function has a 60-second maximum duration. API and entry HTML responses are not cached.
- Form sessions are now durable in Supabase rather than process-local maps. A token issued by one function instance can be validated by another. Scope, IP, expiry, minimum form age and atomic request-ID binding remain enforced. The unique inquiry session hash prevents duplicate inserts; the existing unique order request ID remains the final order idempotency guard.
- Inquiry confirmation and WhatsApp drafts are returned only after a confirmed Supabase insert. Failed or unconfirmed saves retain input and never claim delivery. Webhook status-write errors no longer misreport an already saved inquiry as unsaved.
- Existing encrypted HttpOnly admin sessions and per-request Supabase Auth/allow-list checks remain in place. Keep the same strong `ADMIN_SESSION_SECRET` across all instances/deployments that must share sessions.
- Uploads remain in **private `order-references`**. On Vercel, reference bytes upload directly from the browser to narrowly scoped, signed Supabase Storage URLs, avoiding Vercel's smaller function-request limit. Signed metadata tickets bind each path/type/size/category to its form session and order request. The final save revalidates the actual private bytes before inserting the order. Existing limits remain **8 files, 5 MB each, 20 MB total**. No UI, labels, file controls or design were changed.
- Traditional Node hosts retain the existing in-memory multipart upload transport. No file bytes are written to local disk in either transport.
- Failed direct uploads attempt safe cleanup. Cancellation reconciles with `orders` before deleting anything, retaining references belonging to saved orders even after an interrupted response. Unconfirmed orphaned staged files may require a private maintenance sweep after expiry; never delete paths referenced by an order.
- Expired form-session hashes can be periodically purged in Supabase with a server-only scheduled query shown in migration 002. Expiry is enforced at validation even before cleanup.
- Express rate counters remain best-effort per warm function instance. Configure Vercel Firewall/WAF or a shared edge limiter for global anti-abuse enforcement; the code does not pretend process-local rate limits are globally distributed.

## Files changed / added

| Files | Purpose |
|---|---|
| `package.json`, `package-lock.json`, `.nvmrc`, `.node-version` | Node 22 pin, consistent SQLite-free dependency graph, migration script |
| `api/index.js`, `vercel.json`, `.vercelignore` | Vercel function entry, routes/build settings and private-file exclusions |
| `server/app.js`, new `server/persistence.js` | Supabase inquiry persistence, cloud health and shared durable form sessions |
| `server/orders.js`, new `server/reference-tickets.js` | Cross-instance form sessions; signed private-upload authorization/verification and safe cancellation |
| `src/order/OrderPage.jsx`, new `src/order/upload-references.js` | Conditional Vercel upload transport only; no rendered JSX/layout/style changes |
| `supabase/002_inquiries_serverless.sql` | New isolated private tables, indexes and RLS/grants |
| `server/export-inquiries.js`, new `server/migrate-inquiries.js`, new `scripts/export-legacy-inquiries.py` | Preserve owner export and safe, idempotent offline migration |
| `server/check-supabase.js`, `.env.example`, `.gitignore`, Docker/Compose | Cloud readiness checks and removal of local persistence requirements |
| API/order tests, new cloud/test fixtures, `tests/vercel.test.js`, opt-in live checks | SQLite-free API tests, cross-instance/migration/upload tests and actual cloud verification |
| `README.md`, `VERIFICATION.md`, this report | Current deployment steps, scope and limitations |

No portfolio project, artwork, logo, homepage, navigation, typography, colour, CSS, animation or order-form layout was redesigned or removed.

## Verification performed

1. Actual **Node v22.23.5**: clean lockfile install, production build, **58 Node tests + 60 browser tests = 118 passing deterministic tests**.
2. Handler smoke: exported Vercel Express handler served `/api/health` and `/api/orders/config`; unknown API paths returned 404. This is not a hosted Vercel routing/deployment test.
3. Real Supabase inquiry test: token issued on instance A, save on instance B, full Unicode/special-character readback, replay rejection on A, private table access denial and encoded save-first WhatsApp draft. Exact QA row/token removed.
4. Real browser order test with `VERCEL=1`: all seven sections, exact role colours/fonts, direct signed upload of a **5,242,880-byte (5 MB)** private reference, database readback, byte-for-byte download, anonymous read/write/download denial, short-lived signed read, duplicate/retry recovery and official WhatsApp navigation only after confirmation. Exact test order and file removed; existing order baseline unchanged.
5. All available legacy inquiry fields verified after migration; idempotent re-run and Supabase-based CSV export passed.
6. Source hashes confirm unchanged portfolio/UI/branding files. Supabase existing order/reference baseline comparison passed. Private-data/credential exclusions are checked when packaging.

No actual WhatsApp message was sent; the customer must still press **Send**. No real owner admin account was supplied or invented. The existing admin allow-list is empty, so real owner login still requires the documented bootstrap; mocked admin regressions pass and unauthenticated access remains denied. No Docker execution, physical-device run, Safari/Firefox run or public Vercel launch is claimed.

## Deploy on Vercel

1. Upload/push the **full corrected project folder** from the ZIP, not just the standalone HTML file. Set the Vercel Root Directory to the folder containing `package.json` and `vercel.json`.
2. Confirm **Node.js 22.x** in Project Settings. Committed `engines.node` also pins this major. Clear the failed build cache for the first redeploy.
3. Keep Framework Preset **Vite**, install `npm ci`, build `npm run build`, output `dist` (also committed in `vercel.json`).
4. Set private **Production and Preview** environment variables as appropriate:
   - `SUPABASE_URL`
   - `SUPABASE_ANON_KEY` (publishable key supported by the existing server client)
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `ADMIN_SESSION_SECRET` (at least 32 random characters; stable across instances)
   - Optional `INQUIRY_WEBHOOK_URL` / `INQUIRY_WEBHOOK_SECRET`.
5. Never prefix secrets with `VITE_`. No `DATABASE_PATH`, mounted volume or persistent disk is needed. Vercel automatically supplies `VERCEL=1`, enabling direct reference upload transport.
6. Redeploy, then verify `/api/health` reports `storage: supabase`, direct refreshes of `/order` and `/admin` load, an inquiry saves, and a labelled test order with a private reference is saved before its WhatsApp draft opens. Confirm your real admin account separately.

The downloadable ZIP deliberately excludes `.env`, legacy databases/backups, private exports, customer data, dependencies and QA artifacts. Enter credentials through Vercel's private environment settings; do not publish them in the repository or chat.
