# Static Pages

## Purpose

The static-pages module covers content-led routes that are either section-driven marketing pages or direct legal-content renderers.

## Entry points and ownership

- Section-driven pages: `theme/pages/about-us.jsx`, `theme/pages/contact-us.jsx`, `theme/pages/faq.jsx`, `theme/pages/blog.jsx`
- Legal/content pages: `theme/pages/policy.jsx`, `theme/pages/shipping-policy.jsx`, `theme/pages/return-policy.jsx`, `theme/pages/tnc.jsx`
- Matching sections: `theme/sections/about-us.jsx`, `theme/sections/contact-us.jsx`, `theme/sections/faqs.jsx`, `theme/sections/blog.jsx`, `theme/sections/privacy-policy.jsx`, `theme/sections/shipping-policy.jsx`, `theme/sections/return-refund-policy.jsx`, `theme/sections/terms.jsx`

## Data flow and rendering

- About/Privacy/Shipping/Return/Terms sections mainly pass rich text and headings into page-layout components.
- FAQ uses SSR prefetch in `theme/pages/faq.jsx` to load categories and the active category’s questions.
- Blog uses SSR in `theme/sections/blog.jsx` plus `useBlog` for filtering, search, and pagination.
- Contact Us submits a payload to an external endpoint and uses section props for page heading/subtitle plus FAQ blocks.
- Policy page bypasses sections and renders `LEGAL_DATA.policy` through `HTMLContent`.

## State and edge cases

- FAQ and Blog both depend on URL query params for category/search/pagination behavior.
- Contact Us sanitizes URL-provided prefill values before use.
- Shipping policy injects a style override to force `min-height` behavior.

## Important files

- `theme/pages/faq.jsx`
- `theme/sections/blog.jsx`
- `theme/sections/contact-us.jsx`
- `theme/pages/policy.jsx`
- `theme/queries/faqQuery.js`
- `theme/queries/blogQuery.js`

## Constraints and risks

- Static pages are not uniform; some use sections, some use application content APIs, and one uses legal store data directly.
- Contact Us depends on an external HTTP API rather than FDK GraphQL.

## Maintainer summary

Treat static pages as a family of content routes, not one shared implementation. The main split is section content vs platform data vs external submit API.
