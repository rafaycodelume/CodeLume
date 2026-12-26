# CodeLume Backend

Node.js, Express and MongoDB service for the resource catalog.

## Local development

Use Node.js 24. Copy .env.example to .env and set MONGODB_URI to your MongoDB connection string. MONGODB_DB defaults to codelume_learn.

```sh
npm ci
npm run seed
npm run dev
```

The default port is 3001. Endpoints are GET /, GET /health and GET /api/catalog.

## Render

- Root Directory: codelume-backend
- Build Command: npm ci
- Start Command: npm run seed && npm start
- Environment: MONGODB_URI and optionally MONGODB_DB
- Node version: 24.x

Set CODELUME_BACKEND_URL on the Next.js frontend to the deployed backend base URL and redeploy. The frontend falls back to its bundled catalog if the service is unavailable.

Accounts, payment review and private lessons remain in the Next.js service.
