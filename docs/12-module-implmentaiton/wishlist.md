# Wishlist

## Purpose

The wishlist module displays followed products for the authenticated user and optionally allows moving those products into cart flows.

## Entry points and ownership

- Route page: `theme/pages/wishlist.jsx`
- Main hook: `theme/page-layouts/wishlist/useWishlist.jsx`
- Main renderer: `theme/page-layouts/wishlist/wishlist-component`
- Query contract: `theme/queries/wishlistQuery.js`

## Data flow and rendering

- The page reads SEO metadata from `PAGE`, then gets wishlist state from `useWishlist`.
- It shows `WishlistShimmer` until loading completes.
- Product data is fetched from `followedListing` queries and normalized for wishlist cards and add-to-cart actions.

## State and edge cases

- Auth guard is enforced at the page level.
- Add-to-cart behavior depends on configured page settings and product size availability.
- The module also supports shared-wishlist/query-param behavior inside the hook.

## Important files

- `theme/pages/wishlist.jsx`
- `theme/page-layouts/wishlist/useWishlist.jsx`
- `theme/queries/wishlistQuery.js`

## Constraints and risks

- Wishlist behavior is tightly linked to cart and size-selection logic.
- Anonymous access is intentionally not supported for the standard route.

## Maintainer summary

Wishlist is relatively self-contained, but any add-to-cart change should be checked against PLP/PDP size-selection behavior for consistency.
