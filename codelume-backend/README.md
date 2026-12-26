# CodeLume Backend

Node.js + Express + MongoDB service for the public catalog and free SQL lessons.

## Local setup

Use Node.js 24. Copy .env.example to .env and set MONGODB_URI to your MongoDB connection string. MONGODB_DB defaults to codelume_learn.

```sh
npm ci
npm run seed
npm run dev
```

The service defaults to port 3001. Public endpoints are GET /, GET /health, GET /api/catalog and GET /api/catalog/sql-codex/preview.

## Render

Create a Web Service from this repository.

- Root Directory: codelume-backend
- Build Command: npm ci
- Start Command: npm run seed && npm start
- Environment: MONGODB_URI and optionally MONGODB_DB
- Node version: 24.x

Set CODELUME_BACKEND_URL on the Next.js frontend to the deployed backend's base URL and redeploy. For local development use http://localhost:3001.

The existing Next.js account, payment review and private lesson APIs remain in the frontend service. This service currently supplies public catalog and preview data only. The frontend retains its bundled preview if the service is unavailable.
