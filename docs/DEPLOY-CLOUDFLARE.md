# Deploying foundryops.my on Cloudflare Workers

The site runs as one Cloudflare Worker (`foundryops`) with static assets, in the
Cloudflare account that hosts the `foundryops.my` zone. Configuration is in
`wrangler.jsonc`; the Worker code is in `worker/`.

| Request | Served by |
|---|---|
| `/`, `/services`, `/works`, `/contact`, `/assets/*`, images | Static files from `build/` (Vite), straight from the edge |
| `/api/health`, `/api/blog`, `/api/blog/:slug` | Worker (blog content from the public Sanity dataset) |
| `/blog`, `/blog/:slug`, `/sitemap.xml` | Worker (server-rendered for crawlers, then React takes over) |
| `/api/contact` | Worker, sends mail through Cloudflare Email Routing |

Security headers for static files are in `public/_headers`; the Worker adds the
same set from `worker/securityHeaders.ts`.

## Domain

- `foundryops.my` is attached to the Worker as a custom domain (`routes` in
  `wrangler.jsonc`); Cloudflare manages its DNS record.
- `www.foundryops.my` keeps a proxied CNAME to the apex. A zone Redirect Rule
  ("Redirect www to foundryops.my") sends `https://www.foundryops.my/*` to
  `https://foundryops.my/${1}` with a 301 and the query string kept.
- SSL/TLS → Edge Certificates → Always Use HTTPS is on, so `http://` requests are
  upgraded before the redirect rule runs.

## Commands

```powershell
npm run cf:dev      # build the site and run the Worker locally (http://127.0.0.1:8787)
npx wrangler login  # once per machine
npm run cf:deploy   # build the site and deploy the Worker
```

Local development reads `.dev.vars` (git-ignored) instead of `.env`, so the old
SMTP settings are not used. Emails sent locally are saved as `.eml` files under
`.wrangler/tmp/email/` instead of being delivered.

## Contact form email

The `CONTACT_EMAIL` binding uses Cloudflare Email Routing:

1. Cloudflare dashboard → foundryops.my → Email → Email Routing → enable it
   (this adds the MX/SPF records it needs).
2. Destination addresses → add `foundryops@protonmail.com` and confirm the
   verification email.

Mail is sent from `website@foundryops.my` with the visitor's address as
Reply-To. The destination is locked to the verified address in `wrangler.jsonc`.

## Docker / VPS

The Express server in `server/` and the Docker/Caddy files still work and share
the blog and email code in `shared/`, but production no longer uses them.
