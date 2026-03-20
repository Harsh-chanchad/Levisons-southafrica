# Search

## Purpose

Search provides header-based product discovery, collection suggestions, recent searches, and navigation to the storefront search-results route.

## Entry points and ownership

- Desktop search: `theme/components/header/search.jsx`
- Mobile search: `theme/components/header/mobile-search-modal.jsx`
- Product result renderer: `theme/components/header/ProductRenderingSection/productRenderingSection.jsx`
- Query contract: `theme/queries/headerQuery.js`

## Data flow and rendering

- Search input is debounced before network calls.
- Product results come either from `SEARCH_PRODUCT` GraphQL or from the Algolia extension endpoint when `algolia_enabled` is true.
- Collection suggestions come from `AUTOCOMPLETE`.
- The result renderer normalizes price display and routes to PDP or `/products/?q=...`.

## State and edge cases

- Recent searches persist in `localStorage`.
- Suggestions are only shown once the query length exceeds two characters.
- Desktop and mobile store separate local state and keep slightly different recent-search limits and item counts.

## Important files

- `theme/components/header/search.jsx`
- `theme/components/header/mobile-search-modal.jsx`
- `theme/components/header/ProductRenderingSection/productRenderingSection.jsx`
- `theme/queries/headerQuery.js`

## Constraints and risks

- Search behavior is duplicated across desktop and mobile components.
- The module mixes UI state, storage behavior, and backend selection in component code.

## Maintainer summary

Search is a header subsystem, not a page. If behavior needs to change, update both desktop and mobile codepaths together.
