# Cart

## Purpose

The cart module manages bag display, quantity updates, coupon application, GST details, delivery location, loyalty application, and transition into checkout.

## Entry points and ownership

- Route shell: `theme/pages/cart-landing.jsx`
- Main section: `theme/sections/cart-landing.jsx`
- Core hook: `theme/page-layouts/cart/useCart.jsx`
- Related hooks: `useCartCoupon`, `useCartDeliveryLocation`, `useCartGst`

## Data flow and rendering

- The page redirects away when `globalConfig.disable_cart` is enabled.
- The cart section reads cart state from `useCart`, derives presentation-specific settings from the `price_breakup` block, and renders cart items, coupons, address checks, and totals.
- Payflex is mounted with the current total in the summary area.

## State and edge cases

- Loyalty-point application is persisted in `localStorage` per cart ID.
- The module corrects checkout mode when the required `order_for_customer` block is absent.
- Empty cart, cart invalidity, out-of-stock, and non-serviceable states have dedicated UI branches.

## Important files

- `theme/pages/cart-landing.jsx`
- `theme/sections/cart-landing.jsx`
- `theme/page-layouts/cart/useCart.jsx`
- `theme/page-layouts/cart/useCartCoupon.jsx`
- `theme/components/payflex-widget/payflex-widget.jsx`

## Constraints and risks

- The section contains substantial business logic in addition to rendering.
- Local storage and custom checkout-mode behavior make the module stateful across sessions.

## Maintainer summary

Cart behavior is concentrated in `useCart` and the cart section. Keep block-derived marketing copy separate from mutation logic.
