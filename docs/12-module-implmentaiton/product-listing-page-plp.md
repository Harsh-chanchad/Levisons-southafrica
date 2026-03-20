# Product Listing Page (PLP)

## Purpose

The PLP renders catalog discovery pages, including filters, sorting, grid controls, and optional inline add-to-cart behavior.

## Entry points and ownership

- Route shell: `theme/pages/product-listing.jsx`
- Main section: `theme/sections/product-listing.jsx`
- Layout hook: `theme/page-layouts/plp/useProductListing`
- Main layout: `theme/page-layouts/plp/product-listing`
- Query contract: `theme/queries/plpQuery.js`

## Data flow and rendering

- The page shell reads `PAGE`, sets SEO metadata, and renders `SectionRenderer`.
- `theme/sections/product-listing.jsx` calls `useProductListing({ fpi, props })`.
- While listing state is loading on the client, it swaps to `PLPShimmer`.
- Product, filter, and sorting data are populated from `PLP_PRODUCTS`, with brand/category metadata queries also imported.

## State and edge cases

- Loading mode is editor-configurable: infinite, view-more, or pagination.
- Add-to-cart behavior must handle single-size, hidden-size, and mandatory-pincode cases.
- Algolia support is feature-flagged via `globalConfig?.algolia_enabled`.

## Important files

- `theme/pages/product-listing.jsx`
- `theme/sections/product-listing.jsx`
- `theme/page-layouts/plp/useProductListing.jsx`
- `theme/page-layouts/plp/Components/add-to-cart/add-to-cart.jsx`
- `theme/queries/plpQuery.js`

## Constraints and risks

- The section mixes merchandising config, search backend selection, and add-to-cart behavior, so regressions often span multiple concerns.
- Grid and add-to-cart props are duplicated conceptually across PLP and other merchandising sections.

## Maintainer summary

PLP is a section-driven page whose real behavior lives in the PLP hook and layout. Keep the route shell simple and concentrate changes in the section props or PLP hook.
