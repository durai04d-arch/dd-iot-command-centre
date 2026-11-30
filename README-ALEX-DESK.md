# Alex Desk — private owner handoff

Production page: https://dd-iot-command-centre.vercel.app/alex.html  
Supabase project: `dd-iot-command-centre` (`jnknqdezpfvdikhutsqg`, Mumbai region)  
GitHub: https://github.com/durai04d-arch/dd-iot-command-centre

## Implemented

- Supabase Auth password sign-in (no sign-up UI).
- Private owner-scoped tables for handoff items, messages, workflow run state and audit events.
- Row Level Security enabled on every table; policies scope reads/writes to `auth.uid()`.
- Owner can inspect requests, reply, mark requests completed and place workflow runs in `ready_to_resume`.
- Owner can send a message to Alex's inbox.
- PWA service worker updated to cache the Alex Desk application shell.
- Database security advisor checked after hardening trigger function permissions; no security lints remained.
- Production deployment reached READY; live browser test confirmed the sign-in page and module script render without JS/network errors.

## Owner account setup still required

1. Open the Supabase project dashboard: https://supabase.com/dashboard/project/jnknqdezpfvdikhutsqg
2. In Authentication settings, turn **off public sign-ups** before creating the owner account.
3. In Authentication → Users, invite the owner's DD IoT email address or create the owner account there. Do not send a password in chat or email.
4. Use that account's password to sign in at the production page.
5. Configure the project's Site URL and allowed redirect URLs to include `https://dd-iot-command-centre.vercel.app`.

The account provisioning step is intentionally left to the owner because the email identity and password must be controlled by Durai.

## Not yet implemented / verified

- Email notifications: requires an approved sender/SMTP or email provider and secret configuration. No provider credentials have been added.
- Automatic Alex-side request creation and workflow resumption: the database supports the handoff state, but a continuously running worker/Edge Function has not yet been deployed. A reply sets the linked workflow state to `ready_to_resume`; it does not wake this ChatGPT session.
- Authenticated end-to-end database test: pending creation of the owner's account and sign-in.

## Security notes

The browser uses only the Supabase publishable key. No service-role key or secret is embedded in the website. Never place secrets, passwords, API keys, banking credentials or OTPs in the message body. Keep KYC, payment, legal and identity actions owner-controlled.
