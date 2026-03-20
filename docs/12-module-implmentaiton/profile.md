# Profile

## Purpose

The profile module exposes authenticated account management: personal details, address book, email/phone actions, and profile navigation.

## Entry points and ownership

- Shell wrapper: `theme/components/profile/profile-root.jsx`
- Details page: `theme/pages/profile-details.jsx`
- Address page: `theme/pages/profile-address.jsx`
- Details implementation: `theme/page-layouts/profile/profile-details-page.jsx`
- Address implementation: `theme/page-layouts/profile-address/profile-address-page.jsx`

## Data flow and rendering

- `ProfileRoot` reads `USER_DATA` and wraps children with `ProfileNavigation`.
- `ProfileDetailsPage` derives primary email and phone from `USER_DATA`, then delegates profile updates and reset-password emails through `useAccounts`.
- `ProfileAddressPage` reads addresses from the global store, fetches them on mount, and manages create/edit/delete flows through `useAddress`.

## State and edge cases

- Primary email and phone fallback logic is defensive because data can live in top-level or nested `user` shapes.
- Address forms are rebuilt from country metadata and selected-address state.
- Mobile profile save flow may navigate differently than desktop.

## Important files

- `theme/components/profile/profile-root.jsx`
- `theme/page-layouts/profile/profile-details-page.jsx`
- `theme/page-layouts/profile-address/profile-address-page.jsx`
- `theme/queries/addressQuery.js`
- `theme/queries/emailQuery.js`
- `theme/queries/phoneQuery.js`

## Constraints and risks

- Country-specific address schema behavior is complex and easy to regress.
- Profile actions are split between account hooks and page-local state.

## Maintainer summary

Profile is mostly a composition of account APIs plus address-form schema generation. Validate with real account data before changing field assumptions.
