# Home Page (HP)

## Required setup

- The Fynd page entry must resolve to `home`; the route is implemented in `theme/pages/home.jsx`.
- Home page content is section-driven. Assign sections against the `home` page key exposed by `theme/pages/home.jsx` and rendered through `SectionRenderer`.
- SEO title and description come from `page.seo` when present; otherwise `theme/pages/home.jsx` falls back to translated defaults.
- Theme-wide header, footer, typography, logo, announcement, and homepage-adjacent settings come from `theme/config/settings_schema.json` and `theme/config/settings_data.json`.

## Theme and CMS dependencies

- Home sections must be registered in `theme/sections/index.js`.
- Most homepage merchandising modules are editor-configurable sections such as `hero-image`, `hero-image-slider`, `featured-collection`, `fashion-collection`, `home-hub-slider`, `testimonials`, and `trust-marker` under `theme/sections/`.
- `theme/pages/home.jsx` progressively reveals sections on scroll for non-editor runtime; merchants should validate section order because initial render is not strictly "all sections at once".

## Validation checklist

- `home` page exists and has published sections.
- Page SEO fields are populated if brand-specific metadata is required.
- Images, links, and collection references used by assigned sections are valid.
- Header/footer theme settings are configured because they frame the homepage experience.

## Caveats

- `theme/pages/home.jsx` uses `visibleCount` plus a scroll listener before rendering all sections, so heavy homepage sections should be tested for late-load behavior.
- There is no module-specific server fetch in the home page file; data availability depends on the sections assigned to the page.
