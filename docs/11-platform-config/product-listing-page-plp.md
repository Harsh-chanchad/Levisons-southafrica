# Product Listing Page (PLP)

## Required setup

- The Fynd page entry must resolve to `product-listing`; the route lives in `theme/pages/product-listing.jsx`.
- Assign the `product-listing` section to that page. The implementation is `theme/sections/product-listing.jsx`.
- Merchants must configure the PLP section props that control banners, grid density, loading mode, product count, brand visibility, and add-to-cart behavior.
- If instant search is expected, enable `algolia_enabled` in theme settings; otherwise the PLP and header search fall back to GraphQL product queries.

## Platform and theme dependencies

- Product catalog, category, brand, and collection SEO/meta data are consumed through `theme/queries/plpQuery.js`.
- Add-to-cart behavior depends on page props such as `show_add_to_cart`, `mandatory_pincode`, `hide_single_size`, and `preselect_size`, plus global `disable_cart`.
- PLP pricing behavior also depends on app features exposed through `useThemeConfig` and product listing responses.

## Validation checklist

- `product-listing` page has the PLP section assigned.
- Section props for `loading_options`, `page_size`, and grid settings are reviewed on desktop and mobile.
- `algolia_enabled` matches the intended search backend.
- Product data exists for the route context being tested.

## Caveats

- `theme/sections/product-listing.jsx` reads `globalConfig?.algolia_enabled`; enabling it without a working `/ext/algolia/application/api/v1.0/products` backend will break expected search-assisted flows.
- PLP add-to-cart UX is sensitive to size availability and pincode configuration.
