# DD IoT Solutions — Command Centre

A lightweight installable Progressive Web App (PWA) for active work, product readiness, and an actual-receipts revenue ledger.

## Stack
- Static HTML, CSS and JavaScript (no build step)
- GitHub as the source of truth for baseline project data and version history
- Vercel for hosting
- Browser localStorage for user-entered task and ledger changes

## Deploy
Import this repository into Vercel. Framework preset: **Other**. Build command: leave empty. Output directory: `.` (repository root).

## PWA features\n- Installable from supported browsers over HTTPS. The browser controls when its install prompt is available.\n- Service worker caches the app shell and baseline JSON for repeat visits and offline startup after the first successful load.\n- Baseline JSON uses network-first refresh with cached fallback.\n- Browser-local task and transaction edits remain local to that browser; they are not shared or synced.\n\n## Data model and honest accounting
- `data.json` contains the baseline tasks, activity and confirmed transaction records.
- Dashboard edits are saved in the current browser only. Use Export backup to preserve them.
- To make a shared update visible to every visitor, update `data.json` through a reviewed GitHub commit; Vercel will redeploy.
- Income is counted only after a payment is actually received. Proposed prices, quotes, targets and expected revenue are not collections.
- Net cash result = recorded income − recorded expenses. This is a simple operating ledger, not accounting or tax software.

## Current baseline
- First collection milestone: ₹10,000 (target, not guarantee)
- Actual collections: ₹0
- Recorded expenses: ₹0
- Product: IoT Build & Debug Toolkit, draft created; hardware validation and listing pending.
- No Supabase credentials are included. Supabase is intentionally not enabled until a project URL and anon key are securely configured.

## Updating
Keep task status, dated activity and actual receipts accurate. Never add sample income as if it were real. Do not commit secrets, customer personal data, payment credentials or API tokens.

## License
Internal DD IoT Solutions operations dashboard. All rights reserved unless otherwise agreed.
