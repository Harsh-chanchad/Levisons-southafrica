# Product Recommendation

## Purpose

The product recommendation module renders a slider of recommended products and preserves normal card-level interactions such as wishlist and add-to-cart.

## Entry points and ownership

- Section: `theme/sections/product-recommendation.jsx`
- Product card renderer: `theme/components/product-card/product-card`
- Add-to-cart modal: `theme/page-layouts/plp/useAddToCartModal`

## Data flow and rendering

- The section maps a human-facing `wrapper_name` into a recommendation slug.
- It fetches recommendation results from `/ext/reco-extension/reco`.
- Returned slugs are then passed into `PLP_PRODUCTS` to fetch full product records.
- Results are normalized for variants/media, then rendered in a `react-slick` carousel.

## State and edge cases

- The section short-circuits when wrapper config is missing or when PDP context has no product slug.
- Request ordering is guarded with `latestFetchIdRef` to prevent stale responses from winning.
- Wishlist opens login when the user is anonymous.

## Important files

- `theme/sections/product-recommendation.jsx`
- `theme/queries/plpQuery.js`
- `theme/page-layouts/plp/useAddToCartModal.jsx`

## Constraints and risks

- The module depends on both the recommendation extension and the product listing query.
- Recommendation wrapper naming is stringly typed.

## Maintainer summary

This is a bridge module: extension output is incomplete, so the section enriches it through PLP product queries before rendering.
