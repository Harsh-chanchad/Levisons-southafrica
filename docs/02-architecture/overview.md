---
sidebar_position: 1
title: Architecture overview
---

# Architecture overview

**Owner:** Engineering  
**Last Updated:** 2026-03-10  
**Status:** Approved

## High-level flow

```mermaid
flowchart LR
  subgraph repo
    WP[Webpack build]
    TH[theme/]
    WP --> TH
  end
  subgraph fynd
    FDK[FDK / fdk-store]
    CDN[Theme CDN]
  end
  TH --> FDK
  WP --> CDN
```

## Build

- **Webpack** bundles theme assets; `fdk_feature.enable_section_chunking` affects section chunking.
- Entry points and loaders are defined in `webpack.config.js` (not duplicated here—read from repo).

## Data

- **fdk-store** / **@gofynd/fdk-store-gql** provide storefront data; queries live under `theme/queries/`.
- Pages under `theme/pages/` compose sections and layouts.

## Boundaries

- **Pages** — route-level containers.
- **Sections** — configurable blocks in Fynd theme editor.
- **Page layouts** — checkout, PDP, PLP, cart, etc., under `theme/page-layouts/`.
