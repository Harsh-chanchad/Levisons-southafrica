# Profile

## Required setup

- Profile routes are standalone pages such as `profile-details`, `profile-address`, `edit-profile`, `verify-email`, and profile tabs exported from `theme/index.jsx`.
- These routes require authenticated users; guards are enforced on the page components.
- Address editing depends on country/address metadata exposed through internationalization and address form schemas.

## Platform and theme dependencies

- Profile reads `USER_DATA`, `ADDRESS`, and account mutations from the platform.
- Address CRUD uses `theme/queries/addressQuery.js`.
- Email and phone management depend on `theme/queries/emailQuery.js` and `theme/queries/phoneQuery.js`.

## Validation checklist

- Logged-in user data returns primary email and phone records.
- Address forms load correct country templates.
- Reset-password email flow works from profile details.
- Profile navigation links align with the routes enabled in the theme.

## Caveats

- Mobile and desktop profile flows are not identical; `ProfileDetailsPage` changes navigation behavior below 768px.
- Address form structure depends heavily on country metadata, so environment differences matter.
