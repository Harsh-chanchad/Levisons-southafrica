# Payment Link

## Required setup

- The page entry is `theme/pages/payment-link.jsx`, exported through `getPaymentLink` in `theme/index.jsx`.
- Payment-link IDs must be supplied in the route params expected by `usePayment`.
- The payment-link GraphQL endpoints in `theme/queries/paymentLinkQuery.js` must be available.

## Platform and theme dependencies

- Payment-link detail comes from `CREATE_PAYMENT_LINK`.
- Available payment modes come from `LINK_PAYMENT_OPTIONS`.
- Rendering reuses checkout payment UI from `@gofynd/theme-template/page-layouts/single-checkout/payment/checkout-payment.js`.

## Validation checklist

- Payment-link URLs resolve to a page with a valid ID.
- The payment link is active and not expired.
- Payment options load for the link amount and merchant.

## Caveats

- Expiration handling is client-side and depends on `polling_timeout`.
- This flow bypasses normal cart-first checkout assumptions.
