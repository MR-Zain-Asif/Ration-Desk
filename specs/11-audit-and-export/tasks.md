# Tasks: Restock prefill, slips history CSV, and area coverage summary

- Plan: specs/11-audit-and-export/plan.md

- [ ] 1 (U14, U15, U16): Write failing unit tests `U14-a`, `U15-a`, and `U16-a` in `tests/11-audit-and-export.test.ts` | Files: `tests/11-audit-and-export.test.ts`, `lib/distribution-helpers.ts` (stubs) | Done when: `npm test` runs and the new tests fail with `"Not built yet"`
- [ ] 2 (U14, U15, U16): Implement `getRestockNeeded`, `buildDistributionHistoryCsv`, and `getAreaCoverageSummary` in `lib/distribution-helpers.ts` | Files: `lib/distribution-helpers.ts` | Done when: all tests in `tests/11-audit-and-export.test.ts` pass
- [ ] 3 (U14, U15, U16): Wire Prefill button on `/stock`, Download Slips CSV on `/distribution`, and area coverage bars on `/report` | Files: `app/stock/page.tsx`, `app/distribution/page.tsx`, `app/report/page.tsx` | Done when: all 3 screens render and export cleanly
- [ ] Last: run `npm test` and `npm run build`, set spec status to Done | Done when: both are green
