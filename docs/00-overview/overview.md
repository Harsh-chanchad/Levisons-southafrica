---
sidebar_position: 1
title: Project overview
---

# Project overview

**Owner:** Engineering  
**Last Updated:** 2026-03-10  
**Status:** Approved

## Identity

- **Repository:** Levisons (Fynd theme)
- **Package name:** `Turbo` (see root `package.json`)
- **Theme type:** React (`theme_metadata.theme_type`)

## Runtime

- Theme source lives in `theme/` (pages, sections, components, page-layouts, queries, locales).
- Build uses **webpack** (`webpack.config.js`); output consumed by Fynd theme pipeline.
- FDK context and application/theme IDs are in `.fdk/context.json` (multiple contexts: e.g. LevisonsSouthAfrica, LevisonsProd).

## Key directories

| Path | Role |
|------|------|
| `theme/pages/` | Page entry components (e.g. PDP, PLP, checkout) |
| `theme/sections/` | Section components wired in theme editor |
| `theme/page-layouts/` | Layouts for cart, checkout, PDP, etc. |
| `theme/components/` | Shared UI |
| `theme/queries/` | GraphQL/query modules |
| `docs/11-platform-config/` | Module-wise platform/admin/theme setup notes |
| `docs/12-module-implmentaiton/` | Module-wise code ownership and runtime notes |
| `scripts/` | Build, publish, server |

## Gaps

- Root `package.json` has no test script beyond placeholder.
- Docs do not replace Fynd platform docs; link externally where needed.
