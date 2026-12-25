# PingLog

PingLog is a B2B SaaS changelog and feedback widget. Teams can publish product updates, collect feedback, and let users vote on roadmap ideas.

![PingLog landing page preview](./public/pinglog-preview.png)

## Authentication preview

![PingLog login page preview](./public/pinglog-login-preview.png)

## Stack

- Next.js 16 App Router, React, and TypeScript
- Tailwind CSS 4
- Supabase Auth and PostgreSQL
- Supabase Realtime WebSockets
- Lemon Squeezy subscriptions
- Vercel deployment

## Local development

1. Copy the environment template:

   ```powershell
   Copy-Item .env.example .env.local
   ```

2. Set the required Supabase values in `.env.local`:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` (or Supabase publishable key)
   - `SUPABASE_SERVICE_ROLE_KEY`

3. Install dependencies and start the development server:

   ```powershell
   npm install
   npm run dev
   ```

4. Open `http://localhost:3000`.

Run the production checks before deployment:

```powershell
npm run lint
npm run build
```

## Real-time updates with WebSockets

PingLog uses Supabase Realtime to automatically deliver new changelog updates, feedback submissions, and status changes to open widgets.

1. Add the public Supabase variables to `.env.local`:

   ```text
   NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=YOUR_ANON_OR_PUBLISHABLE_KEY
   ```

2. Apply `supabase/migrations/20261225000000_enable_realtime.sql` to your Supabase database.
3. If you manage database publications manually, also enable the `changelogs` and `feedback_items` tables in **Supabase → Database → Replication**.

The widget reads the public Supabase configuration from `/api/widget/[apiKey]`, opens a native WebSocket connection to `realtime/v1/websocket`, and reloads its data when it receives a PostgreSQL change. It automatically attempts to reconnect every 3 seconds if the connection is lost.

## Supabase setup

- For a new database, apply `supabase/schema.sql`.
- For an existing PingLog database, apply `supabase/migrations/20261113000000_subscriptions_and_plan_limits.sql`.
- In **Authentication → URL Configuration**, add `http://localhost:3000/auth/callback` to the allowed redirect URLs. Add the production callback URL when deploying.
- To enable Google sign-in, configure the Google OAuth client ID and secret under **Authentication → Sign In / Providers → Google**. Set Google's authorized redirect URI to the Supabase callback URL shown on that provider page.

Keep `SUPABASE_SERVICE_ROLE_KEY` on the server and out of client-side code.

## Widget

The widget is loaded using a one-line script tag:

```html
<script src="https://YOUR_PINGLOG_DOMAIN/widget.js" data-key="YOUR_PROJECT_API_KEY" async></script>
```

The widget calls `/api/widget/[apiKey]`. The legacy `/api/widget?key=...` endpoint remains supported. CORS allows cross-origin GET requests and preflights; POST is also allowed because the widget uses it to submit feedback and votes.

## Plans and billing

- Free: one project, up to 10 changelog entries, and a PingLog attribution link.
- Pro: unlimited projects and changelog entries, custom widget colors, and no attribution link.

To enable Lemon Squeezy billing, configure:

- `NEXT_PUBLIC_LEMONSQUEEZY_CHECKOUT_URL`: the Pro checkout URL.
- `LEMONSQUEEZY_WEBHOOK_SECRET`: the webhook signing secret.

Configure Lemon Squeezy to send `subscription_created`, `subscription_updated`, and `subscription_cancelled` events to:

```text
https://YOUR_PINGLOG_DOMAIN/api/webhooks/lemonsqueezy
```

The webhook validates the `X-Signature` HMAC before updating the matching Supabase subscription. Only active or trial subscriptions grant Pro access.

## Environment variables

| Variable | Required | Purpose |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Yes | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Yes | Supabase anon or publishable key |
| `SUPABASE_SERVICE_ROLE_KEY` | Yes | Server-side widget and webhook database operations |
| `NEXT_PUBLIC_APP_URL` | Recommended in production | Public application origin used in dashboard install snippets |
| `NEXT_PUBLIC_LEMONSQUEEZY_CHECKOUT_URL` | For billing | Pro checkout URL |
| `LEMONSQUEEZY_WEBHOOK_SECRET` | For billing | Lemon Squeezy webhook signature secret |

Set production values in Vercel's project environment settings. Do not commit `.env.local` or expose server secrets through `NEXT_PUBLIC_` variables.
