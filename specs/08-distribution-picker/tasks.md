# Tasks: Distribution CNIC picker popup, readiness preview, and stock health badges

- Plan: specs/08-distribution-picker/plan.md

- [x] 1 (U4, U5): Write failing unit tests `U4-a`, `U4-b`, and `U5-a` in `tests/08-distribution-picker.test.ts` | Files: `tests/08-distribution-picker.test.ts`, `lib/distribution-helpers.ts` (stub) | Done when: `npm test` runs and the new tests fail with `"Not built yet"`
- [x] 2 (U4, U5): Implement `getUnservedEligibleFamilies`, `filterPickerFamilies`, and `getPackageReadiness` in `lib/distribution-helpers.ts` | Files: `lib/distribution-helpers.ts` | Done when: all tests in `tests/08-distribution-picker.test.ts` pass
- [x] 3 (U4, U5, U6): Add CNIC popup picker, package readiness preview, and Copy/Print slip buttons to `app/distribution/page.tsx` | Files: `app/distribution/page.tsx` | Done when: clicking a family in the popup fills the CNIC box and previews stock readiness
- [x] 4 (U7): Add Min target and `LOW`/`OK` status badges to `app/stock/page.tsx` | Files: `app/stock/page.tsx` | Done when: Stock table shows target thresholds and `LOW`/`OK` badges
- [x] Last: run `npm test` and `npm run build`, set spec status to Done | Done when: both are green
- [ ] 5 (U4, R9): Keep selected CNIC masked (`maskCnic`) inside the Distribution input box and remove raw CNIC from URL navigation | Files: `app/distribution/page.tsx` | Done when: selecting a family shows `42101-*******-1` in the box and still distributes cleanly
