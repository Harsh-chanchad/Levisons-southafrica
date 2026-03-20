# Product Description Page (PDP)

## Purpose

The PDP is the product decision and conversion surface: image gallery, variants, offers, fulfillment checks, cart actions, recommendations, and reviews all converge here.

## Entry points and ownership

- Route shell: `theme/pages/product-description.jsx`
- Main section/controller: `theme/sections/product-description.jsx`
- Data orchestration hook: `theme/page-layouts/pdp/product-description/useProductDescription`
- Query contract: `theme/queries/pdpQuery.js`
- Related helpers: `theme/helper/cartHelpers.js`, `theme/helper/utils.js`

## Data flow and rendering

- The page reads `PAGE`, `PRODUCT`, and theme config, then builds SEO from product data.
- The required portal mount `#sticky-add-to-cart` is inserted by the page file.
- `theme/sections/product-description.jsx` derives the product slug from the route or from the section prop, then delegates product orchestration to `useProductDescription`.
- The section coordinates gallery, variant selection, size guide, delivery checks, bundles, offers, wishlist, and sticky add-to-cart rendering.

## State and edge cases

- PDP tracks local UI state for size guide, store modal flag, description expansion, buy-now in flight, and sticky CTA behavior.
- Single-size products can collapse size UI when the `hide_single_size` block prop is enabled.
- Add-to-cart and buy-now actions branch on sellability, fulfillment, pincode, and disabled-cart global settings.
- The module handles direct-route PDPs and section-configured product usage through the `product` prop.

## Important files

- `theme/pages/product-description.jsx`
- `theme/sections/product-description.jsx`
- `theme/page-layouts/pdp/product-description/useProductDescription.jsx`
- `theme/page-layouts/pdp/components/*`
- `theme/queries/pdpQuery.js`

## Constraints and risks

- The section is large and couples many concerns in a single file.
- Reviews, recommendations, bundles, fulfillment, and pay-later messaging all share the PDP surface, so changes often have cross-module impact.

## Maintainer summary

`theme/sections/product-description.jsx` is the functional PDP controller. Prefer extracting behavior into smaller hooks/components instead of growing the section further.
