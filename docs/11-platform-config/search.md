# Search

## Required setup

- Search is header-driven rather than a dedicated page module. Main implementations are `theme/components/header/search.jsx` and `theme/components/header/mobile-search-modal.jsx`.
- `always_on_search` controls whether desktop double-row headers keep the search input open by default.
- `algolia_enabled` switches search requests from GraphQL (`SEARCH_PRODUCT`) to the Algolia extension endpoint `/ext/algolia/application/api/v1.0/products`.
- Autocomplete suggestions depend on `AUTOCOMPLETE` in `theme/queries/headerQuery.js`.

## Platform and theme dependencies

- Navigation/header layout must be configured because search is embedded into header components.
- Product search requires the product catalog to be indexed either by the platform GraphQL search or by the Algolia extension if enabled.
- Collection suggestions rely on `searchProduct` results containing collection entries.

## Validation checklist

- Header layout and `always_on_search` behavior are tested for the active theme header mode.
- `algolia_enabled` matches the deployed backend.
- Search suggestions return products and collections for common brand queries.
- `/products/?q=...` navigation resolves correctly.

## Caveats

- Desktop and mobile search use separate components and slightly different result counts.
- Recent searches are stored in `localStorage`, so behavior differs across browsers and devices.
