# Cart

## Required setup

- The Fynd page entry must resolve to `cart-landing`; the route is `theme/pages/cart-landing.jsx`.
- Assign the cart section from `theme/sections/cart-landing.jsx` to the `cart-landing` page.
- Global theme setting `disable_cart` must remain `false` or the page redirects to `/`.
- Cart page blocks should be configured for price-breakup messaging, contact links, and optional "order for customer" behavior.

## Platform and theme dependencies

- Cart data, coupons, GST, fulfillment options, and loyalty application flow are driven by `useCart`, `useCartCoupon`, `useCartGst`, and related GraphQL queries.
- Contact/help links in the price breakup area are section props, not hardcoded platform navigation.
- Payflex messaging is rendered by `theme/components/payflex-widget/payflex-widget.jsx` and should only be considered valid when the Payflex external widget is acceptable for the brand.

## Validation checklist

- `cart-landing` page has the cart section assigned.
- `disable_cart` is off in theme config.
- Coupon, shipping, returns, and contact-us block settings have valid URLs and copy.
- Cart mutation flows work for the active sales channel.

## Caveats

- The cart stores loyalty application flags in `localStorage`.
- Cart rendering assumes a working cart API and can show partial UI degradation when bag data is incomplete.
