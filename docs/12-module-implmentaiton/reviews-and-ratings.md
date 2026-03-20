# Reviews And Ratings

## Purpose

This module renders PDP review summaries, full review listings, filtering/sorting UI, and review submission/report flows backed by the reviews extension.

## Entry points and ownership

- Section wrapper: `theme/sections/reviews-ratings.jsx`
- Main component: `theme/components/reviews-ratings/reviews-ratings.jsx`
- Data hook: `theme/helper/hooks/useRatings.jsx`

## Data flow and rendering

- The section only passes a title prop into the main component.
- `ReviewsRatings` reads the active PDP product from global state and delegates data fetching to `useRating`.
- `useRatings` fetches review config, form config, metrics, paginated review lists, eligibility, submission, voting, and abuse-report actions from `/ext/reviews/api/...`.
- UI state for modal open/close, selected filter, expanded reviews, and vote state is managed with reducers in the component.

## State and edge cases

- Review pages are cached per sort key in hook state.
- The hook resets when the target product changes.
- Review actions assume authenticated requests with cookies included.

## Important files

- `theme/sections/reviews-ratings.jsx`
- `theme/components/reviews-ratings/reviews-ratings.jsx`
- `theme/helper/hooks/useRatings.jsx`

## Constraints and risks

- The feature is entirely dependent on extension endpoints.
- The component is UI-rich and can be hard to regression-test without real review data.

## Maintainer summary

Most logic belongs in `useRatings`. Keep the component focused on presentation and modal state where possible.
