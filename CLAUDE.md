# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm install       # Install dependencies
npm run dev       # Start development server (http://localhost:3000)
npm run build     # Production build
npm run lint      # ESLint via next lint
npm run start     # Start production server
```

There is no test runner configured in this project.

## Architecture Overview

This is a **Next.js 14 App Router** e-commerce app that uses **Shopify as the product/inventory source of truth** and **Supabase (Postgres + Realtime)** as the transactional database for orders, reservations, and a synced product catalog.

### Data flow

1. **Shopify → Supabase sync**: Products, variants, and `on_hand` inventory levels are pulled from Shopify into Supabase via:
   - Manual full sync: `POST /api/shopify/sync` (Admin API) or `POST /api/shopify/sync-storefront` (Storefront API)
   - Webhooks: `products/create`, `products/update`, `inventory_levels/update` → verified with HMAC, deduplicated via `webhook_events` table
   - Cron: `GET /api/cron/shopify-sync?secret=...` (uses Storefront API)

2. **Inventory reservation model**: `available = inventory_levels.on_hand − sum(active reservations)`. Reservations expire after 15 minutes if unpaid (run `/api/jobs/reservation-expiry` on a schedule).

3. **Checkout**:
   - **Paymob**: `POST /api/checkout/paymob-init` creates order + active reservations, returns iframe URL. Paymob webhook (`/api/webhooks/paymob`) verifies HMAC, commits reservations, decrements Shopify inventory.
   - **COD**: `POST /api/checkout/cod` creates order, commits reservations, decrements Shopify inventory immediately.

4. **Shopify inventory decrement**: When an order is confirmed (COD placed, Paymob paid, or admin sets status to `paid`/`cod_confirmed`), the app calls Shopify's GraphQL `inventorySetQuantities` mutation (via `decrementShopifyInventory` in `lib/shopify.ts`) to keep Shopify stock in sync.

### Key directories

- `app/` — Next.js App Router pages and API routes
  - `app/api/` — All API routes (checkout, webhooks, admin, sync, jobs)
  - `app/admin/` — Admin dashboard UI (orders list, order detail, sync page)
- `lib/` — Shared server-side logic
  - `lib/shopify.ts` — Shopify Admin API calls (fetch products, inventory, decrement)
  - `lib/shopify-storefront.ts` — Shopify Storefront API sync
  - `lib/shopify-auth.ts` — Token resolution: `SHOPIFY_ACCESS_TOKEN` (legacy) or Client ID/Secret OAuth (Dev Dashboard)
  - `lib/inventory.ts` — Reservation creation/commit/expiry logic; `getAvailableQuantity()`
  - `lib/orders.ts` — Order number generation (`ORD-NNNN` sequence via Supabase RPC)
  - `lib/paymob.ts` — Paymob 3-step auth→order→payment-key flow; HMAC verification
  - `lib/auth-admin.ts` — Admin request auth: cookie `admin_authorized=1`, `x-admin-key` header, or Supabase JWT checked against `admin_users` table
  - `lib/webhooks/shopify-hmac.ts` — Shopify webhook HMAC verification
  - `lib/webhooks/dedupe.ts` — Webhook deduplication via `webhook_events` table
  - `lib/supabase/server.ts` — `supabaseAdmin` client (service role, bypasses RLS)
  - `lib/supabase/client.ts` — `supabaseClient` (anon key, for browser use)
  - `lib/supabase/database.types.ts` — TypeScript types for all Supabase tables
  - `lib/validations/schemas.ts` — Zod schemas for all API inputs

### Database schema

All tables are in `supabase/migrations/001_initial_schema.sql`. Key tables:
- `products`, `product_variants`, `inventory_levels` — Shopify-synced catalog
- `orders`, `order_items` — transactional orders (currency: EGP)
- `reservations` — status: `active | committed | expired | released`
- `webhook_events` — deduplication (unique on `source + topic + external_id`)
- `admin_users` — optional Supabase Auth admin access

RLS is enabled; all API routes use the service role key (bypasses RLS). The `orders` table is added to `supabase_realtime` publication for the admin dashboard live updates.

### Shopify auth options (set in `.env.local`)

Three mutually exclusive approaches for the Admin API token:
- **Option A** (`SHOPIFY_ACCESS_TOKEN`): legacy custom app token (`shpat_...`)
- **Option B** (`SHOPIFY_CLIENT_ID` + `SHOPIFY_CLIENT_SECRET`): Dev Dashboard app with OAuth token exchange (24h tokens, auto-refreshed). New setups must use this since legacy apps can't be created after Jan 2026.
- **Option C** (`SHOPIFY_STOREFRONT_ACCESS_TOKEN`): Storefront API only — avoids Cloudflare 403 on token exchange, but limited to storefront queries (no inventory write).

### Admin auth

Three ways to authenticate admin API requests (checked in `lib/auth-admin.ts`):
1. Cookie `admin_authorized=1` (set by `POST /api/admin/login` with `ADMIN_SECRET`)
2. Header `x-admin-key: <ADMIN_SECRET>` or `Authorization: Bearer <ADMIN_SECRET>`
3. `Authorization: Bearer <supabase_jwt>` where email is in `admin_users` table

The admin UI at `/admin` redirects to `/admin/login` if not authenticated.
