# Gulnegar — Turkmen Carpet Atelier

A responsive Persian RTL storefront for handmade Turkmen carpets.

## Stack
- Next.js 16 App Router
- React 19
- TypeScript
- CSS animations and custom textile motifs

## Current scope
- Responsive Persian storefront and product discovery
- Search, filtering, wishlist and cart persisted in the visitor's browser
- Product-detail dialog and checkout form shell
- Server order/payment integrations intentionally disabled until a production database and local payment provider are configured

## Run locally

```bash
npm install
npm run dev
```

## Production setup

See `docs/production-readiness.md` before enabling order persistence, authentication or payment. Never expose gateway secrets in client-side code.
