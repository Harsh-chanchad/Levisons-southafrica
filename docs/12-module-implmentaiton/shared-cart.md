# Shared Cart

## Purpose

Shared Cart lets a tokenized shared bag be viewed and imported into the current session’s cart.

## Entry points and ownership

- Route page: `theme/pages/shared-cart.jsx`
- Page layout: `theme/page-layouts/shared-cart/shared-cart.jsx`
- Query contract: `theme/queries/sharedCartQuery.js`

## Data flow and rendering

- The route is a thin wrapper around the shared-cart layout.
- The layout delegates most UI to `@gofynd/theme-template/pages/shared-cart/shared-cart`.
- Shared-cart data is fetched through `useSharedCart`, which consumes `sharedCartDetails` and `updateCartWithSharedItems`.
- The local page only customizes loading and empty states before handing off to the upstream library component.

## State and edge cases

- Empty shared carts show a local `EmptyState`.
- Token validity determines whether the page can recover cart items at all.

## Important files

- `theme/pages/shared-cart.jsx`
- `theme/page-layouts/shared-cart/shared-cart.jsx`
- `theme/queries/sharedCartQuery.js`

## Constraints and risks

- Most rendering is inherited from the upstream theme-template package, so local customization points are limited.
- Shared-cart correctness depends on token handling outside this repo.

## Maintainer summary

Local ownership is intentionally light here. Prefer keeping token/query handling local and leaving presentation aligned with the upstream shared-cart package.
