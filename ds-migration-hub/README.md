# DS Migration Hub

Internal tool for Design and Engineering: measures the UpKeep web app against the Design System, from the code.

## What's here (V1)

- **Audit engine** (`engine/`) — deterministic static analysis, no AI. Parses every file in `src/` with the TypeScript parser, resolves each JSX element to the layer it comes from, applies the versioned mapping (`engine/mapping.v1.json`), and compares legacy props against the DS component APIs.
- **Hub app** (`src/`) — React + Vite, built on Radix Themes (the DS's documented fallback) and styled with UpKeep DS tokens synced from the DS branch.
- Sections: Overview, Product Audit, Components (mapping, long tail, DS inventory), Audit History. Migration Tracker (V2), Quality & Risks (V3) and Impact (V4) are placeholders.

## Run an audit

```bash
npm run audit -- --product <web-app checkout on main> --ds <web-app checkout on DES-587>
npm run sync-tokens -- --ds <web-app checkout on DES-587>   # only when DS tokens change
```

Each run writes `public/data/runs/<date>-<sha>.json` and updates `public/data/index.json`. It records the branch, commit, timestamp, scope, methodology version, findings and confidence. Commit the snapshot, and the deploy picks it up.

## Data and security

- Snapshots hold **findings only**: file paths, line numbers, component names and counts. They never hold source code. The engine's working folder (`engine/.work`) is deleted after every run.
- Paths and component names are still proprietary. **Deploy only behind Vercel Authentication** (or equivalent), never as a public deployment.
- Repository credentials never reach the browser. The one-click "Run audit" (V1.1) will be a GitHub Actions `workflow_dispatch` using a read-only GitHub App installed by an org admin.

## Rules the Hub follows

- A screen is never marked validated just because it imports DS components. Design approval and functional QA stay explicit (V2).
- Every number carries how it was obtained: `verified`, `inferred` or `manual-needed`. Anything not measured is labeled as such.
- Generated data and manual data (estimates, notes, owners, approvals) are stored apart (V2).

## Develop

```bash
npm install
npm run dev      # http://localhost:5174
npm run build
```
