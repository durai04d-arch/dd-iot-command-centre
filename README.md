# Alex Calling Centre — DD IoT Solutions

A responsive workspace for managing AI appointment-setting operations.

## Current implementation
- Overview, live-call monitor, customers, call history, recordings, transcripts, follow-ups, reports and settings.
- Customer creation and searchable directory.
- Local browser persistence for customer entries.
- Honest empty states: no fabricated calls, recordings, transcripts or conversion metrics.
- Outbound calling remains disabled until a server-side telephony provider, webhook handling and AI voice pipeline are configured.

## Deploy
Static site. Import the repository into Vercel with Framework Preset **Other**, Build Command empty, and Output Directory `.`.

## Security and production requirements
Do not put telephony credentials or Supabase service-role keys in browser code. Use server-side functions for outbound call initiation and provider webhooks. Configure authentication, owner-scoped database access, recording consent, retention and access controls before storing real customer data or call recordings.

## Data status
Customer entries currently use browser localStorage and are not synced between devices. Call history, recordings, transcripts, live audio, AI voice and reporting require backend/provider integration.
