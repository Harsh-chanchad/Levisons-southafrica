# Checkout

## Purpose

The checkout module handles address selection/creation, shipment/service-plan resolution, price breakup, coupon carry-forward, and payment processing in a single-page flow.

## Entry points and ownership

- Route page: `theme/pages/single-page-checkout.jsx`
- Main composed layout: `theme/page-layouts/checkout/checkout.jsx`
- Address hook: `theme/page-layouts/single-checkout/address/useAddress.jsx`
- Payment hook: `theme/page-layouts/single-checkout/payment/usePayment.jsx`
- Query contract: `theme/queries/checkoutQuery.js`
- Custom shipping APIs: `theme/helper/checkout-api.js`

## Data flow and rendering

- The route reads cart, shipment, auth, app feature, and custom step state from FDK stores.
- It syncs the current step into `fpi.custom`.
- `Checkout` composes `SingleAddress`, `SinglePageShipment`, `CheckoutPayment`, and summary components.
- Address selection can trigger shipment fetch and later payment-option fetch.
- Payment state is reused for both normal checkout and payment-link flows.

## State and edge cases

- Checkout state is URL-param heavy: `id`, `buy_now`, `address_id`, `billing_address_id`, `failed`.
- Google Maps support is conditional on theme settings.
- Payment hook handles QR, UPI, stored cards, credit note, and link-payment variants.
- Shipping-application success is tracked separately from address selection.

## Important files

- `theme/pages/single-page-checkout.jsx`
- `theme/page-layouts/checkout/checkout.jsx`
- `theme/page-layouts/single-checkout/address/useAddress.jsx`
- `theme/page-layouts/single-checkout/payment/usePayment.jsx`
- `theme/helper/checkout-api.js`

## Constraints and risks

- Checkout is spread across route, layout, hooks, GraphQL queries, and custom fetch APIs.
- `usePayment` is large and serves multiple payment entry paths, which increases coupling.

## Maintainer summary

Checkout is already hook-driven but still tightly coupled. Treat address, shipment, and payment as separate subdomains when refactoring.
