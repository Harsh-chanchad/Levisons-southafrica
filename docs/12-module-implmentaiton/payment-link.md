# Payment Link

## Purpose

Payment Link is a dedicated payment surface for external order payment requests that should not enter the normal cart-first checkout funnel.

## Entry points and ownership

- Route page: `theme/pages/payment-link.jsx`
- Shared payment hook: `theme/page-layouts/single-checkout/payment/usePayment.jsx`
- Query contract: `theme/queries/paymentLinkQuery.js`
- Supporting UI: `theme/components/payment-link/*`

## Data flow and rendering

- The page uses `usePayment` to fetch link detail and available payment modes.
- While loading, it renders `PaymentLinkLoader`.
- When the link is valid, it renders order amount/header information plus the shared checkout payment component from the theme-template package.
- When the countdown expires or link detail is missing, it renders `LinkExpired`.

## State and edge cases

- The countdown state is handled client-side through `paymentLinkData.polling_timeout`.
- Link payment reuses the general payment hook, so payment-option state must handle both cart and link contexts.

## Important files

- `theme/pages/payment-link.jsx`
- `theme/page-layouts/single-checkout/payment/usePayment.jsx`
- `theme/queries/paymentLinkQuery.js`
- `theme/components/payment-link/countDown.jsx`

## Constraints and risks

- Reusing `usePayment` for both checkout and payment-link adds branching complexity.
- Link validity is runtime data dependent and can expire while the user is on the page.

## Maintainer summary

Payment Link is a checkout-adjacent flow, but it should be treated as its own entry path because it starts from a payment-link ID, not a normal storefront cart journey.
