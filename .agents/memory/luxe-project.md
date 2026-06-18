---
name: LUXE project setup
description: Key gotchas for the LUXE luxury fashion e-commerce app
---

## Generated API hook naming conventions

Orval generates hooks with names that differ from naive guesses. Always grep `lib/api-client-react/src/generated/api.ts` before using a hook in a page component.

Key differences discovered:
- Orders list → `useListOrders` (not `useGetOrders`)
- Products list → `useListProducts` (not `useGetProducts`)
- Wishlist add → `useAddToWishlist` (not `useAddToWishlistItem`)

**Why:** Orval derives names from the OpenAPI `operationId`. If the spec uses `listOrders` as the operationId, the hook is `useListOrders`.

**How to apply:** When writing a new page, grep the generated file for the resource name before wiring up.

## Auth token wiring

JWT is saved to `localStorage` key `luxe_token` on login. The `setAuthTokenGetter` from `@workspace/api-client-react` must be called in `main.tsx` (before React renders) so all generated hooks automatically attach the Bearer header.

**Why:** The custom-fetch layer checks `_authTokenGetter` before every request. Without calling `setAuthTokenGetter`, authenticated endpoints always get 401.

## Admin role

Default registration always creates `customer` role. To create an admin, run SQL: `UPDATE users SET role = 'admin' WHERE email = '...'`.

Demo admin: `admin@luxe.com` / `admin123`
