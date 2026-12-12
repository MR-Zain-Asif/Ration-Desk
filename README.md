# Ration Desk

**Live app:** (add your Vercel link here)

## What it does
Ration Desk is a pure-white web app for a welfare desk in Karachi that distributes free monthly ration packages to eligible low-income families. Volunteers register families with masked CNICs, enter incoming stock across 5 side-by-side item boxes, distribute monthly packages with a one-click unserved CNIC picker and printable slips, and export monthly CSV reports—backed by **Supabase Postgres** and **Neon Auth** with volunteer/supervisor roles.

## Features
- [x] Feature 1: Families (`specs/01-families/`)
- [x] Feature 2: Stock (`specs/02-stock/`)
- [x] Feature 3: Distribution day (`specs/03-distribution/`)
- [x] Feature 4: Monthly report (`specs/04-report/`)
- [ ] Change 1
- [ ] Change 2
- [x] Optional level 2: Supabase Postgres database (`specs/05-database/`)
- [x] Optional level 3: Neon Auth login & supervisor roles (`specs/06-login/`)
- [x] Feature 7: Desk dashboard, family search/filter, and slip history (`specs/07-desk-dashboard/`)
- [x] Feature 8: Distribution CNIC picker popup, readiness preview, and stock badges (`specs/08-distribution-picker/`)
- [x] Feature 9: Supervisor review queue, Approve & Give Ration, and package capacity (`specs/09-review-queue-and-workflow/`)
- [x] Feature 10: Pure white theme UI and dedicated Hero section (`specs/10-white-theme-ui/`)
- [x] Feature 11: Restock prefill, slips CSV export, and area coverage bars (`specs/11-audit-and-export/`)
- [x] Feature 12: 5-box bulk stock entry, presets, progress bars, and volunteer tools (`specs/12-bulk-stock-and-volunteer-tools/`)

## How to run it
```bash
npm install
npm run dev
```
Then open http://localhost:3000

## How to run the tests
```bash
npm test
npm run build
```

## Made by
MR-Zain-Asif · SMIT BootCamp 8.0
