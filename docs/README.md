# Levisons documentation

**Owner:** Engineering  
**Reviewers:** Theme Team, QA  
**Last Updated:** 2026-03-10  
**Last Reviewed:** 2026-03-10  
**Status:** Approved

## Purpose

This directory is the **source of truth** for project documentation. The published portal is built with Docusaurus from `website/` and deployed on Vercel.

## Structure

| Folder | Purpose |
|--------|--------|
| `00-overview` | Project identity, scope, glossary |
| `01-getting-started` | Local setup, env, first run |
| `02-architecture` | Runtime, build, data flow |
| `03-reference` | Inventories (pages, sections, queries) |
| `04-how-to` | Runbooks and procedures |
| `05-operations` | Deploy, rollback, incidents |
| `06-decisions` | ADRs |
| `07-quality` | Lint, testing, standards |
| `08-contributing` | PR workflow, conventions |
| `09-theme` | Theme-specific deep dives |
| `10-business-requirement` | Business workflows (if needed) |
| `11-platform-config` | Platform, CMS, and theme setup dependencies by module |
| `12-module-implmentaiton` | Code ownership and runtime implementation notes by module |

## Local preview

```bash
npm run docs:dev
```

## Build

```bash
npm run docs:build
```

## Governance

- Use **lowercase** `.md` only (uppercase `.MD` breaks Docusaurus discovery).
- Keep architecture docs aligned with the repo; note gaps explicitly.
- Update **Last Updated** when changing substantive content.
