---
sidebar_position: 1
title: 'ADR 0001: Docs-as-code with Docusaurus'
---

# ADR 0001: Docs-as-code with Docusaurus

**Status:** Accepted  
**Date:** 2026-03-10  
**Owner:** Engineering

## Context

The repo needs a single source of truth for onboarding, architecture, and operations without coupling docs to the theme webpack bundle.

## Decision

- Maintain markdown under repo-root `docs/`.
- Publish via **Docusaurus** in `website/` with `path: '../docs'`.
- Deploy static output on **Vercel** using repo-root `vercel.json` (Mode A).

## Consequences

- Docs changes do not affect storefront runtime.
- Builds require Node 20 and isolated PostCSS in `website/` to avoid Tailwind leakage from root.
