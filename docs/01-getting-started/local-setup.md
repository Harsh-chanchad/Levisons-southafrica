---
sidebar_position: 1
title: Local setup
---

# Local setup

**Owner:** Engineering  
**Last Updated:** 2026-03-10  
**Status:** Approved

## Prerequisites

- Node.js **20+** (matches Vercel recommendation for docs; theme build uses existing repo engines).
- npm

## Theme development

From repository root:

```bash
npm install
npm run dev
```

- `dev` runs webpack in watch mode and the local server (`scripts/server.js`).
- `build` / `build:local` produce distributable assets; `publish:theme` publishes to Fynd.

## Docs portal only

```bash
npm run docs:dev
```

Install website deps first if needed:

```bash
npm ci --prefix website
```

## Environment

- FDK context is configured in `.fdk/context.json`. Do not commit secrets; tokens in that file should be rotated if exposed.
