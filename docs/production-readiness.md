# Production readiness — گل‌نقش

This repository currently contains a storefront prototype, not a live commerce backend.

## Included now
- Persian RTL storefront, responsive layouts, and a hero photo credited to the Government of Turkmenistan; the thread overlay is animated with CSS.
- Search, filters, product details, cart and favourites.
- Cart and favourites are stored in the current visitor's browser only.
- Sample product names, sizes and prices are illustrative. Replace them with verified inventory and seller-approved prices.

## Required before accepting real orders
1. Provision a dedicated PostgreSQL database for this store (do not reuse an unrelated HRMS or OMIND database).
2. Apply a reviewed schema for products, inventory, customers, addresses, orders, order lines, payment attempts and audit events.
3. Connect server-side authentication for the admin area and role-based authorization.
4. Connect a payment provider that legally supports the seller's country and settlement bank. Add merchant credentials only as encrypted Vercel environment variables.
5. Implement a server-side payment initiation endpoint, signed callback verification, idempotency, order status transitions and reconciliation.
6. Add transactional email/SMS, shipping rules, refund workflow, privacy notice, terms, and backups.
7. Replace all sample rug artwork with actual photographs and confirm each pattern attribution with the artisan or curator.

## Environment variables (names only)
- DATABASE_URL
- PAYMENT_PROVIDER
- PAYMENT_MERCHANT_ID
- PAYMENT_SECRET
- AUTH_SECRET

Never place a payment secret, database connection string or service-role key in a NEXT_PUBLIC_* variable.

## Payment state
No payment provider is configured. The checkout UI explicitly displays preview-only status and does not claim to accept money or persist orders.

## Pattern attribution
Teke, Yomut and Salor labels are grounded in museum collection records. Use these as collection filters, not as a guarantee that a particular sample carpet is historically attributable to a tribe. The labels «بازوبندی» and «شاه‌بازوبندی» are editable shop taxonomy labels and need confirmation before publication.