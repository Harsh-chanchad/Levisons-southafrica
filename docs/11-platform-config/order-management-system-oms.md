# Order Management System (OMS)

## Required setup

- OMS-related routes are standalone pages exported from `theme/index.jsx`, including:
  - `orders-list`
  - `order-status`
  - `shipment-details`
  - `refund-order`
  - `order-tracking`
  - `order-tracking-details`
- These pages require working order, shipment, and refund APIs through GraphQL queries in `theme/queries/ordersQuery.js`, `theme/queries/shipmentQuery.js`, and `theme/queries/refundQuery.js`.
- Authenticated account access is required for orders list and most shipment/refund flows.

## Platform and theme dependencies

- Buy-again depends on cart mutations and product re-order payloads.
- Shipment tracking and refund details require shipment-level OMS data to be populated.
- Successful checkout redirect must include `success` and `order_id` query params for `order-status`.

## Validation checklist

- Orders list returns data for the current account.
- Shipment details and refund queries succeed for representative orders.
- Buy-again works for at least one reorderable order.
- Order-status polling resolves newly placed orders within the expected retry window.

## Caveats

- `theme/pages/order-status.jsx` polls `ORDER_BY_ID` up to five times before showing a pending state.
- `theme/pages/order-tracking.jsx` delegates to `@gofynd/theme-template`, so some behavior is inherited rather than local.
