# Product Description Page (PDP)

## Required setup

- The page entry must resolve to `product-description`; the route is `theme/pages/product-description.jsx`.
- Assign the PDP section (`theme/sections/product-description.jsx`) to the `product-description` page.
- PDP block order matters. The section reads block-level props for size guide, offers, pincode, price labels, and size-collapsing behavior.
- Product SEO should be configured at catalog level because `theme/pages/product-description.jsx` uses `PRODUCT.product_details.seo` first and falls back to product name, short description, and first media item.

## Platform and theme dependencies

- Product data comes from `theme/queries/pdpQuery.js`.
- Delivery and fulfillment depend on pincode and fulfillment option responses, plus checkout/cart helpers.
- `disable_cart`, `show_price`, `show_quantity_control`, image sizing, and related theme settings affect PDP behavior.
- Reviews and recommendations are separate sections and require their own extension backends if enabled on the page.

## Validation checklist

- `product-description` page has the PDP section assigned.
- PDP blocks are configured in the intended order and with the intended visibility.
- Variant, size chart, bundle, and fulfillment data exist for tested products.
- Theme settings for cart disablement and serviceability are aligned with storefront expectations.

## Caveats

- The page injects a required `#sticky-add-to-cart` mount node; do not remove it from `theme/pages/product-description.jsx`.
- PDP behavior changes significantly for single-size, unsellable, or unserviceable products.
