// The only place that reads app env variables (same rule as in the admin panel).
// See .env.example.
//
// - `npm run dev`: requests go to /api on the dev server, which proxies them to
//   API_PROXY_TARGET (vite.config.ts) — no CORS issues on localhost.
// - production build (Vercel): requests go straight to VITE_API_URL; that origin's
//   backend must list the storefront domain in CLIENT_URLS (CORS).
export const ENV = {
  API_URL: import.meta.env.DEV
    ? '/api'
    : (import.meta.env.VITE_API_URL || 'http://localhost:4000').replace(/\/+$/, ''),
}
