# CodeLume Learn

A Next.js learning storefront for SQL Codex with a responsive landing page, free previews, a chapter reader, practice answers, bookmarks, progress and manual payment approval.

## Local development

Use Node.js 22.13 or newer.

```sh
npm install
npm run dev
```

Open http://localhost:3000. Run `npm run build` and `npm start` for a production build.

## Vercel deployment

Set the project Root Directory to `codelume-frontend` and the framework to Next.js. Connect an Upstash Redis database through the Vercel Marketplace and set these environment variables for the desired deployment environments.

- `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN`
- Alternatively, `KV_REST_API_URL` and `KV_REST_API_TOKEN` are supported.
- `CODELUME_ADMIN_TOKEN` should be a long random secret.

Redeploy after setting the variables. Vercel requires external storage for persistent records. The app uses local SQLite for development and other persistent Node.js hosts when Redis is not configured.

## Admin and access

Open Admin Products from the footer and enter the admin token. Review payment details outside the site, then approve the request in the admin screen. The approved browser gains access when it opens My Library or reloads.

Local records are stored in `.data/learn.sqlite`. Redis stores records when configured. Browser identity uses a locally stored random identifier. Clearing browser storage loses access to that identity. Cross-device accounts and automatic payment verification are not included.

The PHP, JavaScript and Python volumes are coming-soon catalogue entries. SQL is the available reader content.

## Smoke test

After building, run `node scripts/smoke.mjs` to test the production page and access control.
