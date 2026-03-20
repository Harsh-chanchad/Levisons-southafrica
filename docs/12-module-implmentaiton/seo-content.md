# SEO Content

## Purpose

SEO/content behavior in this theme is distributed across page entry files and content sections rather than centralized in one subsystem.

## Entry points and ownership

- Page SEO shells: `theme/pages/home.jsx`, `theme/pages/product-listing.jsx`, `theme/pages/product-description.jsx`, `theme/pages/about-us.jsx`, `theme/pages/contact-us.jsx`, `theme/pages/blog.jsx`, `theme/pages/wishlist.jsx`
- Blog detail query: `theme/queries/blogQuery.js`
- Helmet provider: `theme/providers/global-provider`

## Data flow and rendering

- Most page files read `page.seo`, sanitize title/description, and call `getHelmet`.
- PDP uses `PRODUCT.product_details.seo` and falls back to product fields.
- Blog detail content can expose `seo.title`, `seo.description`, and `seo.canonical_url` through `GET_BLOG`.
- Content-heavy sections pass rich text/code props into page-layout renderers.

## State and edge cases

- Missing SEO values degrade to translated defaults or product text, not to empty tags.
- SEO logic is page-specific, so consistency must be maintained manually.

## Important files

- `theme/pages/home.jsx`
- `theme/pages/product-listing.jsx`
- `theme/pages/product-description.jsx`
- `theme/pages/blog.jsx`
- `theme/queries/blogQuery.js`

## Constraints and risks

- There is no single reusable SEO abstraction beyond `getHelmet`.
- CMS content quality directly affects metadata quality for static pages.

## Maintainer summary

When changing SEO behavior, search across page entry files first. The repo does not centralize page metadata rules.
