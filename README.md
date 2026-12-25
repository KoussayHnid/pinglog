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

## Temps réel avec WebSockets

PingLog utilise Supabase Realtime pour pousser automatiquement les nouvelles mises à jour du changelog, les suggestions et les changements de statut vers les widgets ouverts.

1. Ajoutez les variables publiques dans `.env.local` :

   ```text
   NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=YOUR_ANON_OR_PUBLISHABLE_KEY
   ```

2. Appliquez `supabase/migrations/20261225000000_enable_realtime.sql` dans Supabase.
3. Activez également les tables `changelogs` et `feedback_items` dans **Supabase → Database → Replication** si vous gérez la publication manuellement.

Le widget lit la configuration publique Supabase depuis `/api/widget/[apiKey]`, ouvre un WebSocket natif vers `realtime/v1/websocket`, puis recharge les données dès qu'un changement PostgreSQL est reçu. Le widget se reconnecte automatiquement toutes les 3 secondes après une perte de connexion.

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
