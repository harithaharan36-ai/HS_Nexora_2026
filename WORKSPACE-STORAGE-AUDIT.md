# Workspace storage audit

Observed snapshot-eligible files: **189.46 MiB**, approximately matching the reported 189.3 MB. Physical filesystem usage is much higher because dependencies and caches are excluded from saved snapshots. No files deleted or modified by this audit; PNG optimization was measured in memory only. This report and a small hash manifest are new audit files.

## Largest saved files

| Size (MiB) | File path |
|---:|---|
| 44.12 | `/home/user/HS-Nexora-Vercel-Fixed.zip` |
| 44.12 | `/home/user/HS-Nexora-Integrated-Website.zip` |
| 25.89 | `/home/user/HS-Nexora-Full-Website.html` |
| 8.97 | `/home/user/HS-Nexora-Website.zip` |
| 2.70 | `/home/user/uploads/create-a-poster-for-food-shop-completely-unique-an.png` |
| 2.70 | `/home/user/hs-nexora/public/projects/posters/food-shop.png` |
| 2.65 | `/home/user/uploads/To (7).png` |
| 2.65 | `/home/user/hs-nexora/public/projects/posters/prompt-to-prototype.png` |
| 2.16 | `/home/user/uploads/image-1.png` |
| 2.16 | `/home/user/hs-nexora/design-reference/homepage-reference.png` |
| 2.11 | `/home/user/uploads/create-a-poster-for-coffee-shop.png` |
| 2.11 | `/home/user/hs-nexora/public/projects/posters/coffee-shop.png` |
| 2.04 | `/home/user/qa/production-full.png` |
| 2.01 | `/home/user/uploads/d29b8a1c-47b1-4e74-ad69-087cee928e21.png` |
| 1.88 | `/home/user/qa/desktop-full.png` |
| 1.88 | `/home/user/uploads/create-a-poster-for-burgershop.png` |
| 1.88 | `/home/user/hs-nexora/public/projects/posters/burger-shop.png` |
| 1.67 | `/home/user/hs-nexora/public/projects/floral-art.png` |
| 1.54 | `/home/user/uploads/make-it-more-inovative-design.png` |
| 1.54 | `/home/user/hs-nexora/public/projects/logos/harisuba-burger-logo.png` |
| 1.36 | `/home/user/uploads/HS Nexora_ Metallic Tech Emblem.png` |
| 1.36 | `/home/user/hs-nexora/public/brand/original-logo.png` |
| 1.23 | `/home/user/qa/hs-web-studio-screenshot.png` |
| 1.20 | `/home/user/hs-nexora/public/services/ai-video-generation.png` |
| 1.17 | `/home/user/qa/mobile-full.png` |
| 0.97 | `/home/user/qa/food-posters-desktop.png` |
| 0.96 | `/home/user/qa/poster-modal.png` |
| 0.89 | `/home/user/uploads/create-it-for-coffee-shop.png` |
| 0.89 | `/home/user/hs-nexora/public/projects/logos/hs-coffee-logo.png` |
| 0.83 | `/home/user/uploads/IEEE.png` |

## Main findings

- `HS-Nexora-Integrated-Website.zip` and `HS-Nexora-Vercel-Fixed.zip` are byte-for-byte identical (SHA-256 comparison), 44.12 MiB each. Both contain the latest correction and 257 entries. Keeping both provides no extra backup coverage.
- `HS-Nexora-Website.zip` is an older 8.97 MiB release; its entry names do not include the current correction. Not needed to run the current website, but removal still requires approval.
- `HS-Nexora-Full-Website.html` is a 25.89 MiB standalone export duplicating source, artwork and fonts in a convenient one-file preview. Useful deliverable, but not the live project source.
- QA screenshots total 18.72 MiB. They are test evidence, not runtime assets. Do not remove the whole QA folder: it also contains private historical database backups, exports and audit records that must be retained.
- Original upload images duplicate several runtime originals. They are deliberately NOT proposed for deletion: preserve both user uploads and the site assets, especially supplied brand/logo/poster originals.
- `public` and `dist` contain repeated build copies. `dist` is generated, but the running preview uses it. Preserve it during this cleanup. It is already excluded from saved snapshots.
- No video files found among snapshot-eligible workspace files. AI Video Generation uses a still-image thumbnail; there is no oversized service video to transcode.
- Approximately 701 MiB `.cache`, 344 MiB `.npm`, 159 MiB project `node_modules`, and 185 MiB QA Node installation are mostly browser/dependency caches. These are excluded from saved snapshots, so deleting them would not solve the 128 MiB snapshot limit and would impair available QA tooling. Leave them in place.

## Compression assessment

- ZIP files are already compressed. Removing redundant exports gives far more benefit than recompressing images.
- Runtime thumbnails already use WebP; retain those. Original portfolio and brand images remain untouched.
- In-memory lossless PNG trials: `qa/production-full.png` saves only 0.092 MiB, `qa/desktop-full.png` saves 0.086 MiB; the AI thumbnail source PNG saves 0.160 MiB. This is insufficient to solve a roughly 61.5 MiB overage.
- Optional QA-only WebP conversion can be performed after approval, but it would change file format and is unnecessary under the recommended plan. No lossy image changes are proposed to essential assets.

## Approval choices

1. **Recommended: remove only the three generated ZIP exports.** Saves 97.21 MiB; estimated saved usage **92.24 MiB**, about 35.8 MiB free. Keeps the standalone HTML, complete project source/assets, uploads, all QA and private database backups. ZIPs can be regenerated from the retained project later (one at a time when needed).
2. **Keep one current ZIP:** remove `HS-Nexora-Vercel-Fixed.zip`, `HS-Nexora-Website.zip`, and QA `.png/.jpg/.jpeg/.webp` screenshots only. Saves about 71.81 MiB; estimated usage **117.65 MiB**, about 10.4 MiB free. Keeps Integrated ZIP and standalone HTML. No private data, logs or other QA files removed.
3. **Keep one current ZIP and all QA:** remove Vercel-Fixed ZIP, the old Website ZIP and standalone HTML. Saves about 78.98 MiB; estimated usage **110.48 MiB**, about 17.5 MiB free. HTML can be regenerated.

Estimates exclude the few KiB added by this audit. No cleanup has run; explicit approval is required.

## Integrity and unsaved files

A SHA-256 manifest was captured before cleanup at `/home/user/qa/storage-before-cleanup.json` (hashes and paths only; no file contents). After approved cleanup, compare every retained file against this manifest and inspect current package contents. Source, portfolio, Supabase, server/API, order/admin, brand assets, private `.env`, and database-related files must remain unchanged.

The storage warning does not expose the list of 15 unsaved filenames. Critical current files are present on disk, including current App/data/styles, social icon component, demo helper, both Supabase SQL migrations, correction documentation and AI/social tests. Freeing space permits the platform to attempt saving currently present files at the next snapshot, but this agent cannot force or confirm that platform snapshot. If the 15 files are absent from disk, their names or the platform warning list are needed; current ZIP exports may offer recovery before deletion.

Current Integrated ZIP cross-check: **0 missing packaged files and 0 differing files** compared with the current workspace (before this audit).
