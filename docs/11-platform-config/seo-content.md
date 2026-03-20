# SEO Content

## Required setup

- Page-level SEO should be populated for content pages because route files such as `theme/pages/home.jsx`, `theme/pages/product-listing.jsx`, `theme/pages/about-us.jsx`, `theme/pages/contact-us.jsx`, `theme/pages/blog.jsx`, and `theme/pages/wishlist.jsx` all read `page.seo`.
- PDP SEO should be populated at product level because `theme/pages/product-description.jsx` prefers `PRODUCT.product_details.seo`.
- Blog detail SEO depends on the `seo` fields returned by `GET_BLOG` in `theme/queries/blogQuery.js`.

## Content dependencies

- Content-heavy pages use section props (`heading`, `content`, subtitles, FAQ blocks) and must be populated in the CMS/theme editor.
- Footer legal and content links rely on theme settings such as `footer_about_us_url`, `footer_blog_url`, `footer_privacy_policy_url`, `footer_return_refund_policy_url`, `footer_shipping_policy_url`, and `footer_terms_of_service_url`.

## Validation checklist

- Page SEO fields are set for major landing pages.
- Product SEO fields are set for representative PDP products.
- Footer link settings point to the actual published URLs.
- Structured content pages have real editor content, not empty code blocks.

## Caveats

- If SEO fields are absent, the code falls back to translated defaults or product data, which may be acceptable but not brand-optimized.
- There is no central SEO module; behavior is distributed across page entry files.
