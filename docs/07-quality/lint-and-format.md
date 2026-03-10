---
sidebar_position: 1
title: Lint and format
---

# Lint and format

**Owner:** Engineering  
**Last Updated:** 2026-03-10  
**Status:** Approved

## Commands

```bash
npm run lint
npm run lint:fix
npm run format
```

- ESLint: Airbnb + Prettier; scope includes `theme/**/*.{js,jsx}` per scripts.
- Pre-commit hooks may run lint + format (see `package.json` / husky).

## Docs build

```bash
npm run docs:build
```

Fix MDX/sidebar errors before merging doc changes.
