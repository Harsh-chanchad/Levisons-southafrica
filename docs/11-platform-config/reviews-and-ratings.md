# Reviews And Ratings

## Required setup

- Add the `reviews-ratings` section (`theme/sections/reviews-ratings.jsx`) to PDP pages where reviews should appear.
- Review APIs must be available under `/ext/reviews/api/...`; the implementation uses both v1 and v2 endpoints.
- Logged-in users are required for review submission and some review actions.

## Platform and theme dependencies

- Product identity comes from the active PDP product UID.
- Review configuration depends on:
  - `/ext/reviews/api/v2.0/configurations?widget=product_review`
  - `/ext/reviews/api/v2.0/configurations?widget=review_form`
- Metrics, listing, eligibility, voting, and abuse-report calls are all extension-backed.

## Validation checklist

- Review extension endpoints respond for the active environment.
- PDP product UIDs map to review entities.
- Review submission is tested with an eligible authenticated account.
- Sort and pagination responses are valid.

## Caveats

- No fallback data source exists if the reviews extension is unavailable.
- The implementation intentionally disables review voting in UI code with `ENABLE_REVIEW_VOTING = false`.
