# Static Pages

## Required setup

- Levisons uses multiple static/content pages implemented through sections:
  - `about-us`
  - `contact-us`
  - `faq`
  - `blog`
  - `shipping-policy`
  - `return-policy`
  - `tnc`
  - `policy`
- For section-driven pages, assign the matching section to the matching page key exposed by files in `theme/pages/`.
- Rich text pages such as About, Privacy, Shipping, Return/Refund, and Terms expect editor-managed `code`/rich-text content passed into section props.

## Platform and theme dependencies

- `policy` also depends on `LEGAL_DATA.policy` from the platform and renders through `theme/pages/policy.jsx`.
- FAQ requires category and FAQ content to exist in platform content APIs.
- Blog requires application content blogs to exist and be published.
- Contact Us submits to the external URL defined in `theme/helper/constant.js`.

## Validation checklist

- Required static pages exist and have published sections/content.
- Footer links in theme settings point to the correct page URLs.
- FAQ categories and blog content are populated.
- Contact Us endpoint accepts requests for the current company/application.

## Caveats

- Some pages are pure section content while `policy` bypasses page sections and renders platform legal data directly.
- Contact Us depends on an external API key and endpoint, not only on FDK GraphQL.
