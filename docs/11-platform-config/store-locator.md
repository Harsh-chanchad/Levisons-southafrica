# Store Locator

## Required setup

- The locator landing page is `locate-us`, rendered by `theme/pages/locate-us.jsx` with the `theme/sections/locate-us.jsx` section assigned.
- The detail page uses the custom template route declared in `theme/custom-templates/index.jsx` at `/c/locate-us/:storeSlug`.
- The store data source must be available at `/ext/store-locator/v1.0/getStores/?perPage=100`.
- If maps are expected, provide `map_api_key` and `map_id` in theme settings.

## Platform and theme dependencies

- Store-detail intro, showcase, and map content also read brand-specific theme settings such as `store_detail_intro_*` and `store_detail_product_showcase_*` from `settings_schema.json`/`settings_data.json`.
- Shared cache between locator list and detail pages uses `fpi.custom.setValue("storeData", ...)`.

## Validation checklist

- `locate-us` page has the locator section assigned.
- Store-locator extension endpoint returns store records in the expected shape.
- Google Maps settings are configured when maps should render.
- Slug-based detail links resolve for representative stores.

## Caveats

- The fetch is capped at `perPage=100`.
- Deep links to store detail pages still depend on the same extension endpoint when cache is empty.
