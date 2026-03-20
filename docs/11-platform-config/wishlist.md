# Wishlist

## Required setup

- Wishlist uses the standalone route `theme/pages/wishlist.jsx`.
- The page is auth-guarded with `wishlistAuthGuard`.
- Page-level settings defined in `theme/pages/wishlist.jsx` must be configured if merchant behavior differs from defaults:
  - `show_add_to_cart`
  - `card_cta_text`
  - `mandatory_pincode`
  - `hide_single_size`
  - `preselect_size`

## Platform and theme dependencies

- Wishlist product data comes from `theme/queries/wishlistQuery.js`.
- Add-to-cart behavior depends on sellable sizes and the cart being enabled globally.
- SEO title/description can be configured at page level through `page.seo`.

## Validation checklist

- Wishlist route is enabled for the sales channel.
- Wishlist API returns followed products for the logged-in user.
- Add-to-cart settings match the intended UX for single-size and pincode-gated products.

## Caveats

- Wishlist cannot function for anonymous users in the normal route flow.
- The page shows a custom shimmer first, so loading and empty states should be reviewed separately.
