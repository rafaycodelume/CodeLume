# CodeLume Learn

A Next.js App Router learning storefront for SQL Codex. Includes a responsive landing page, three free lessons, a chapter reader, practice answers, bookmarks, progress, a product catalogue and manual payment approval.

## Run locally

Use Node.js 22.13 or newer.

```sh
npm install
npm run dev
```

Open http://localhost:3000. For production run `npm run build` followed by `npm start`.

## Admin and access

Set `CODELUME_ADMIN_TOKEN` to a long random secret in `.env.local` before starting the server. Open Admin Products from the footer and enter the token. Review transaction details outside the site, then approve the request in the admin screen. The approved browser gains access when it opens My Library or reloads.

Records are stored in `.data/learn.sqlite`. Back up this directory and use persistent storage on your server. Browser identity is a locally stored random identifier. Clearing browser storage loses access to that identity. Cross-device accounts and automatic payment verification are not included.

The PHP, JavaScript and Python volumes are coming-soon catalogue entries. The SQL lessons are the only available reader content.
