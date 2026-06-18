# LUXE — Luxury Fashion E-Commerce

A world-class luxury fashion e-commerce platform with a cinematic dark/light design, champagne gold accents, and a full shopping experience.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 8080, proxied at `/api`)
- `pnpm --filter @workspace/luxe-store run dev` — run the frontend (proxied at `/`)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string, `SESSION_SECRET` — JWT signing secret

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React + Vite, Framer Motion, Tailwind CSS, Cormorant Garamond + Inter fonts
- API: Express 5 (port 8080, base path `/api`)
- DB: PostgreSQL + Drizzle ORM
- Auth: JWT (stored in localStorage key `luxe_token`, auto-attached via `setAuthTokenGetter`)
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec at `lib/api-spec/openapi.yaml`)
- Build: esbuild (CJS bundle)

## Where things live

- `artifacts/api-server/src/routes/` — all route handlers (auth, catalog, commerce, users)
- `artifacts/luxe-store/src/pages/` — frontend pages (home, shop, product-detail, collections, login, register, account, wishlist, orders, admin)
- `artifacts/luxe-store/src/components/` — layout, navbar, cart-drawer, product-card, ui
- `lib/db/src/schema/` — Drizzle schema (users, catalog, commerce)
- `lib/api-spec/openapi.yaml` — OpenAPI spec (source of truth for API contract)
- `lib/api-client-react/src/generated/` — generated React Query hooks (do not edit manually)

## Architecture decisions

- JWT auth: token saved to localStorage and injected via `setAuthTokenGetter()` in `main.tsx`; all API hooks automatically send Bearer header
- Password hashing: SHA-256 with a fixed salt (suitable for demo; upgrade to bcrypt for production)
- Product enrichment: `enrichProducts()` helper in `catalog.ts` joins categories, collections, primary images, ratings, and wishlist status in a single pass
- Admin role: set `users.role = 'admin'` directly in DB; default registration always creates `customer` role
- All prices stored as `numeric` strings in DB, parsed to `float` on output

## Product

- **Homepage**: Cinematic full-bleed hero, editorial sections, featured products, new arrivals, collections, newsletter signup
- **Shop**: Full product grid with category/sort/price/stock/new/bestseller filtering and pagination
- **Product Detail**: Image gallery, size/color selectors, add-to-cart/wishlist, reviews, related products
- **Collections**: Editorial showcase of named collections
- **Cart**: Slide-in drawer with quantity controls, remove, and subtotal
- **Wishlist**: Saved items with move-to-cart action
- **Orders**: Full order history with status badges
- **Account**: Dashboard with order counts, recent orders, admin link
- **Admin**: Dashboard with revenue/order/user stats, recent orders with status updates, category breakdown

## Demo credentials

- Admin: `admin@luxe.com` / `admin123`
- Register any email to create a customer account

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Gotchas

- After running codegen (`pnpm --filter @workspace/api-spec run codegen`), the generated hook names may differ from intuition. Check `lib/api-client-react/src/generated/api.ts` for exact names (e.g. `useListOrders` not `useGetOrders`, `useListProducts` not `useGetProducts`).
- Do not call `pnpm run dev` at workspace root — use workflows or `--filter` flag.
- The `enrichProducts()` function in `catalog.ts` does multiple DB calls; if performance matters, refactor to JOIN queries.

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
