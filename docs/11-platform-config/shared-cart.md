# Shared Cart

## Required setup

- The page entry is `theme/pages/shared-cart.jsx`, exported through `getSharedCart` in `theme/index.jsx`.
- Shared cart URLs must contain a valid token consumable by `sharedCartDetails`.
- Shared-cart GraphQL endpoints in `theme/queries/sharedCartQuery.js` must be enabled.

## Platform and theme dependencies

- The page delegates most rendering to `@gofynd/theme-template/pages/shared-cart/shared-cart`.
- Shared cart recovery and cart update behavior depend on the tokenized shared cart payload.

## Validation checklist

- Shared cart tokens resolve to cart data with items.
- Empty and invalid token behavior is reviewed.
- Updating local cart with shared items works for the active account/session.

## Caveats

- Most presentation logic is inherited from the upstream theme-template package, not authored locally.
