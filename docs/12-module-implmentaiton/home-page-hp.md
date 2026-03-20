# Home Page (HP)

## Purpose

The home page is the section-composed storefront entry point. It is intentionally thin: the page shell handles SEO, section gating, and progressive section reveal, while actual business content lives in assigned sections.

## Entry points and ownership

- Route shell: `theme/pages/home.jsx`
- Section registry: `theme/sections/index.js`
- Shared page chrome: `theme/components/header/*`, `theme/components/footer/*`

## Data flow and rendering

- `theme/pages/home.jsx` reads `PAGE` from the FDK global store.
- SEO is built from `page.seo` and translated fallbacks, then passed through `getHelmet`.
- The page renders only when `page.value === "home"`.
- In non-editor mode it initially renders only a subset of sections and expands to the full list after the first scroll event.

## Config dependencies

- Theme-wide display values come from `useThemeConfig`.
- Individual home modules are implemented as standalone sections under `theme/sections/`.

## Constraints and risks

- Progressive reveal means section order and above-the-fold placement matter.
- There is no dedicated home query layer in the page shell; all data assumptions are pushed into the assigned sections.

## Maintainer summary

Treat `theme/pages/home.jsx` as a composition shell. Most homepage changes belong in the assigned sections, not in the route file.
