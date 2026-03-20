# Checkout

## Required setup

- Checkout uses the `single-page-checkout` route in `theme/pages/single-page-checkout.jsx`; no section assignment is required on that page.
- Address, shipment, and payment depend on live cart, address, and payment platform APIs in `theme/queries/checkoutQuery.js`.
- If Google Maps based address UX is desired, enable `is_checkout_map` and supply both `map_api_key` and `map_id` in theme settings.
- Shipping service-plan support requires the custom APIs used by `theme/helper/checkout-api.js`: `/api/checkout/getServicePlan` and `/api/checkout/priceadjustment`.

## Platform and theme dependencies

- Logged-in and guest checkout differ; the page reads `LOGGED_IN`, `CART_ITEMS`, `SHIPMENTS`, and `APP_FEATURES`.
- Header behavior depends on `show_secondary_header_on_checkout`.
- Payment-link handling is separate from normal checkout and is documented independently.

## Validation checklist

- Checkout route loads with a valid cart ID in query params.
- Address fetch and address selection work for the target country/countries.
- Payment modes are returned for the active cart total.
- Google Maps settings are either fully configured or intentionally disabled.
- Custom shipping plan endpoints are reachable if service-plan pricing is required.

## Caveats

- `theme/helper/hooks/useGoogleMapConfig.jsx` treats the checkout map as enabled only when `is_checkout_map` and `map_api_key` are set.
- Checkout state is spread across URL params, FDK global stores, and `fpi.custom` values such as `currentStep`.
