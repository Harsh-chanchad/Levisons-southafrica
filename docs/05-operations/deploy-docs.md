---
sidebar_position: 1
title: Deploy docs on Vercel
---

# Deploy docs on Vercel

**Owner:** Frontend Platform / Engineering  
**Last Updated:** 2026-03-10  
**Status:** Approved

## Strategy

- **Mode A (recommended):** Repo root as Vercel project root; build runs `npm ci --prefix website` then `npm --prefix website run build`; output `website/build`.
- Ensures `website/` can read `../docs` during build.

## Vercel settings

1. Import repo; Framework preset **Other** (avoid CRA auto-detection).
2. Node.js **20**.
3. Do not override install/build/output if `vercel.json` is present.

## Production promotion

If auto-deploy is not desired for production, use **Promote to Production** on a preview deployment, or set Ignored Build Step to `exit 0` for manual-only builds (see `.agents/skills/docs-platform-rollout/references/skills-usage-and-vercel-deployment.md`).
