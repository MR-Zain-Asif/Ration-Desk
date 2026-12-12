# Tasks: Bulk multi-item stock boxes and volunteer workflow tools

- Plan: specs/12-bulk-stock-and-volunteer-tools/plan.md

- [ ] 1 (U17, U18, U20, U21): Write failing tests `U17-a`, `U18-a`, `U20-a`, and `U21-a` in `tests/12-bulk-stock-and-volunteer-tools.test.ts` | Files: `tests/12-bulk-stock-and-volunteer-tools.test.ts`, `lib/distribution-helpers.ts` (stubs) | Done when: `npm test` runs and the new tests fail with `"Not built yet"`
- [ ] 2 (U18, U20, U21): Implement `getPresetBundleQuantities`, `getFamilyMonthSlipMap`, and `getTodayDistributionStats` in `lib/distribution-helpers.ts` | Files: `lib/distribution-helpers.ts` | Done when: all tests in `tests/12-bulk-stock-and-volunteer-tools.test.ts` pass
- [ ] 3 (U17, U18, U19): Replace stock dropdown with 5 side-by-side item input boxes, preset bundle buttons, and progress bars in `app/stock/page.tsx` | Files: `app/stock/page.tsx` | Done when: volunteers can enter quantities next to each item name and save in one click
- [ ] 4 (U20, U21, U22, U23): Add monthly slip badge to `/families`, Today's Summary to `/distribution`, Copy Unserved List to `/report`, and Role Guide to `/` | Files: `app/families/page.tsx`, `app/distribution/page.tsx`, `app/report/page.tsx`, `app/page.tsx` | Done when: all volunteer tools render cleanly on white theme
- [ ] Last: run `npm test` and `npm run build`, set spec status to Done | Done when: both are green
