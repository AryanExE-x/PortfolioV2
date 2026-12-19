# PortfolioV0.10 on Supabase

The connected project is `vtzopjswabfwmzefggaf`. The database setup has already been applied through Supabase MCP. [The SQL file](./supabase/schema.sql) records the schema and scheduled worker. It targets this project and includes its dashboard URL.

## View submissions

- [Drawings](https://supabase.com/dashboard/project/vtzopjswabfwmzefggaf/editor/17753?schema=public) are public. Each `drawboard_entries` row contains a PNG data URL, author and timestamp. Delete a row in Table Editor to moderate the board. The website shows only drawings saved in this table. Older browser-only sketches from V0.9 stay on their original device.
- [Call requests](https://supabase.com/dashboard/project/vtzopjswabfwmzefggaf/editor/17765?schema=public) require dashboard access. Each `hire_inquiries` row includes the caller’s name, email, role, request and submission time. The website can submit a request but cannot read private rows, edit submissions or delete posts.

## View the PNG files

Open [Storage → Files](https://supabase.com/dashboard/project/vtzopjswabfwmzefggaf/storage/files) and choose **Portfolio Drawboards**. Select a PNG for a preview or download. Its filename is the drawing ID followed by `.png`. The bucket stays private. The gallery reads the original PNG from the public drawing row so new sketches appear immediately.

Every insert in `drawboard_entries` queues one copy in `drawboard_uploads`. The scheduled job `portfolio-drawboard-storage` checks for pending uploads every minute and handles up to five per run. The [Edge Function](./supabase/functions/portfolio-drawboard-sync/index.ts) uploads from the database, downloads the file and compares every byte before reporting success. Only a matching one-time token can trigger a copy. No browser needs a Storage write policy or privileged key.

In Table Editor, `verified_at` records success. If a copy fails, check `last_error` and `next_attempt_at`. Retries preserve existing files. To remove a sketch completely, delete the gallery row and its private PNG separately. Removing only the PNG leaves the public gallery entry intact.

The setup is already deployed. To recreate it, first apply [schema.sql](./supabase/schema.sql), create the private bucket with the exact name above, deploy `portfolio-drawboard-sync` using the [function configuration](./supabase/config.toml), then apply [drawboard-storage.sql](./supabase/drawboard-storage.sql). The migration queues existing drawings automatically.

## Run locally or deploy

1. Use Node 24 and run `npm ci`. The local connection lives in the ignored `.env.local`. On a fresh checkout, copy `.env.example` to `.env.local` and fill in the [publishable key](https://supabase.com/dashboard/project/vtzopjswabfwmzefggaf/settings/api-keys).
2. Run `npm run dev` and open the URL shown. Use `npm test`, `npm run lint` and `npm run build` to verify changes. The tests use isolated Postgres and simulated HTTP responses. They do not send email.
3. For Vercel, set the project root to the folder containing this package.json, use the Vite preset and publish `dist`. Copy `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` from the local file into the deployment environment and rebuild. Vite bundles these values into the browser app. Use only the public Supabase key there.

## Email notifications

[Supabase Cron](https://supabase.com/dashboard/project/vtzopjswabfwmzefggaf/integrations/cron/jobs) runs `portfolio-call-notifications` every minute. It processes up to five queued requests per run. Resend sends one plain-text message per request to **contact.aryan.p@gmail.com** with the details, ID and a link filtered to the request. Sign in to Supabase to open the link.

[Supabase Vault](https://supabase.com/dashboard/project/vtzopjswabfwmzefggaf/integrations/vault/secrets) holds the private settings.

- `portfolio_resend_api_key` holds a [Resend sending key](https://resend.com/api-keys).
- `portfolio_resend_from` holds the sender address on a [verified domain](https://resend.com/domains). Without it, the worker uses `onboarding@resend.dev`. [Resend limits that test sender](https://resend.com/docs/knowledge-base/403-error-resend-dev-domain) to the account’s own email. Use a verified sender for production.

Check `notification_error`, `notification_attempts` and `next_attempt_at` on a request to diagnose a delay. A failed send leaves the row intact. The worker backs off from one minute to 64 minutes and retries with a [stable idempotency key](https://resend.com/docs/dashboard/emails/idempotency-keys). When you save a replacement key or sender in Vault, the next scheduled run picks up pending notifications automatically. No new submission is needed. A populated `notified_at` and `resend_id` indicate provider acceptance. Check [Resend](https://resend.com/emails) for final delivery or bounce status.
