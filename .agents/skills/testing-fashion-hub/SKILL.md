---
name: testing-fashion-hub
description: Test the Fashion-Hub LUXE store end-to-end. Use when verifying product catalog, images, shop page, or product detail page changes.
---

# Testing Fashion-Hub (LUXE Store)

## Architecture

- **Frontend**: React + Vite at `http://localhost:5173` (pnpm workspace: `@workspace/luxe-store`)
- **API Server**: Express.js at `http://localhost:8080` (pnpm workspace: `@workspace/api-server`)
- **Database**: PostgreSQL (Drizzle ORM)
- **Monorepo**: pnpm workspaces with shared packages under `lib/`

## Local Dev Setup

1. Start PostgreSQL (ensure `DATABASE_URL` is set)
2. Start API server: `pnpm --filter @workspace/api-server run dev`
3. Start frontend: `pnpm --filter @workspace/luxe-store run dev`
4. The frontend needs a Vite proxy to reach the API. Add to `artifacts/luxe-store/vite.config.ts` under `server`:
   ```ts
   proxy: {
     "/api": {
       target: "http://localhost:8080",
       changeOrigin: true,
     },
   },
   ```
   Without this proxy, the frontend will crash with `categories?.map is not a function` because API requests return HTML instead of JSON.

## Seeding the Database

```bash
DATABASE_URL="postgresql://user:pass@localhost:5432/fashionhub" pnpm --filter @workspace/scripts exec tsx src/seed.ts
```

This creates 66 products (25 apparel, 12 accessories, 10 handbags, 10 shoes, 9 jewelry), each with 2 Unsplash images. The first image per product is marked `is_primary = true`.

## Key Code Paths for Product Images

- **API enrichment**: `artifacts/api-server/src/routes/catalog.ts` -- `enrichProducts()` joins `product_images WHERE is_primary = true` to populate `primaryImage` field
- **Product card rendering**: `artifacts/luxe-store/src/components/product-card.tsx` -- shows `<img>` when `primaryImage` is non-null, falls back to "LUXE" text div when null
- **Product detail page**: `artifacts/luxe-store/src/pages/product-detail.tsx` -- shows main image + thumbnail gallery from `product.images` array
- **Shop page**: `artifacts/luxe-store/src/pages/shop.tsx` -- fetches products with categories filter, uses `ProductCard` component
- **Homepage**: `artifacts/luxe-store/src/pages/home.tsx` -- "Featured Pieces" section uses `useGetFeaturedProducts` (bestseller products)

## Testing Product Images

### API verification (fast, shell-based)
```bash
curl -s "http://localhost:8080/api/products?limit=100" | python3 -c "
import json, sys
data = json.load(sys.stdin)
products = data['products']
null_imgs = [p for p in products if p.get('primaryImage') is None]
print(f'Total: {data[\"total\"]}, Null images: {len(null_imgs)}')
for p in null_imgs: print(f'  MISSING: [{p[\"id\"]}] {p[\"name\"]}')
"
```

### UI verification
1. `/shop` -- Check "X Results" count, verify all product cards show `<img>` tags (not "LUXE" placeholder text)
2. `/shop/:id` -- Check main image loads, thumbnail gallery shows 2 images
3. `/` (homepage) -- Scroll to "Featured Pieces", verify 4 product cards have images

### What "broken" looks like
- Product card shows gray box with "LUXE" text instead of an image
- Broken image icon (browser default) if Unsplash URL returns 404
- Shop page crash: `categories?.map is not a function` means the API proxy is missing

## Validating Unsplash URLs
Some Unsplash photo IDs may stop working over time. Validate with:
```bash
curl -sI -o /dev/null -w "%{http_code}" "https://images.unsplash.com/photo-XXXXX?w=800"
```
Expected: HTTP 200. If 404, the photo ID needs to be replaced in the seed script.

## Devin Secrets Needed

- `DATABASE_URL` -- PostgreSQL connection string (can use local instance: `postgresql://devin:devin@localhost:5432/fashionhub`)

## Admin Credentials (for seed data)

- Email: `admin@luxe.com`, Password: `admin123`
