# Store Locator

## Purpose

Store locator provides a searchable store list, a store-detail page, and a Google Maps visualization built on extension-backed store data.

## Entry points and ownership

- Landing page shell: `theme/pages/locate-us.jsx`
- Landing section: `theme/sections/locate-us.jsx`
- Landing implementation: `theme/page-layouts/locate-us/locate-us-custom.jsx`
- Detail route registration: `theme/custom-templates/index.jsx`
- Detail implementation: `theme/custom-templates/store-detail.jsx`

## Data flow and rendering

- The landing page fetches stores from `/ext/store-locator/v1.0/getStores/?perPage=100` and caches them in `fpi.custom`.
- Search is client-side and filters across store name and address fields.
- Clicking `MORE DETAILS` derives a slug with `generateStoreSlug` and navigates to `/c/locate-us/:storeSlug`.
- The detail page reuses cached store data when present and fetches again on deep-link entry when needed.

## State and edge cases

- List/detail synchronization depends on `fpi.custom` state, not a dedicated data layer.
- Invalid slugs fall back to `PageNotFound`.
- Google Maps rendering is gated by `mapApiKey` and `mapId` from `useGoogleMapConfig`.

## Important files

- `theme/page-layouts/locate-us/locate-us-custom.jsx`
- `theme/custom-templates/store-detail.jsx`
- `theme/helper/hooks/useGoogleMapConfig.jsx`
- `theme/helper/utils.js`
- `theme/components/store-detail/*`

## Constraints and risks

- The store API shape is assumed directly in component code.
- Fetch size is hardcoded to 100 stores.

## Maintainer summary

This is an extension-backed feature with a custom route. Keep slug generation and store payload assumptions aligned across list and detail flows.
