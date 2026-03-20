# Product Recommendation

## Required setup

- Add the `product-recommendation` section (`theme/sections/product-recommendation.jsx`) to PDP or other pages where recommendations should render.
- Section props must define the page context and wrapper/recommendation slug.
- The recommendation backend must be available at `/ext/reco-extension/reco`.

## Platform and theme dependencies

- For PDP context, the module also needs the active product slug from `PRODUCT.product_details.slug`.
- Recommended product slugs are enriched through `PLP_PRODUCTS` in `theme/queries/plpQuery.js`.
- Add-to-cart and wishlist controls depend on normal product-card/cart capabilities.

## Validation checklist

- Section is assigned on the intended pages.
- `wrapper_name` maps to a valid recommendation slug for the extension.
- PDP context pages have valid product slugs.
- Returned recommendation slugs resolve back to storefront products.

## Caveats

- The section performs a two-step fetch: recommendation slugs first, then product details.
- Empty recommendation responses are handled, but the section has no CMS fallback content.
