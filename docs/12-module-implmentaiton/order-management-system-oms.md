# Order Management System (OMS)

## Purpose

OMS covers order history, order-status confirmation, shipment detail/refund flows, tracking, and buy-again behavior after purchase.

## Entry points and ownership

- Orders list: `theme/pages/orders-list.jsx`
- Order-status page: `theme/pages/order-status.jsx`
- Orders hook: `theme/page-layouts/orders/useOrdersListing.jsx`
- Status renderer: `theme/page-layouts/order-status/order-status.jsx`
- Query contracts: `theme/queries/ordersQuery.js`, `theme/queries/shipmentQuery.js`, `theme/queries/refundQuery.js`

## Data flow and rendering

- Orders list uses `ORDER_LISTING` and query-string filters to fetch up to 50 orders.
- Buy-again converts `bags_for_reorder` into an `ADD_TO_CART` mutation, then refreshes cart details.
- Order-status polls `ORDER_BY_ID` after checkout success until order data appears or polling times out.
- Shipment details and refund flows read shipment-level OMS fields from dedicated queries.

## State and edge cases

- Orders list supports date-range and status filters through URL params.
- Order-status has separate success, polling, and payment-failure branches.
- Some order tracking flows are delegated to upstream `@gofynd/theme-template` pages.

## Important files

- `theme/pages/orders-list.jsx`
- `theme/pages/order-status.jsx`
- `theme/page-layouts/orders/useOrdersListing.jsx`
- `theme/page-layouts/order-status/order-status.jsx`
- `theme/queries/ordersQuery.js`
- `theme/queries/shipmentQuery.js`
- `theme/queries/refundQuery.js`

## Constraints and risks

- OMS behavior spans several standalone pages rather than one bounded module.
- Upstream theme-template dependencies reduce local ownership for some tracking UI.

## Maintainer summary

Use the orders hook and query files as the source of truth for OMS data contracts. Order-status polling logic is the main custom behavior to watch.
