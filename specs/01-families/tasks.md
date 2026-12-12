# Tasks: Register families and check eligibility

- Plan: specs/01-families/plan.md

> Each task takes 30 minutes or less. Write tests before code. Tick [x] only when the check passes.

- [ ] 1 (R1, R2, R3, R4, R5, R6, R7, R8, R9, R10): Write failing unit tests for all 20 acceptance criteria (`R1-a` to `R10-a`) importing from `@/lib/ration-desk` | Files: `tests/01-families.test.ts` | Done when: `npm test` runs `tests/01-families.test.ts` and every new test fails with `"Not built yet"`
- [ ] 2 (R9): Implement `maskCnic(cnic)` to mask the middle 7 digits as `*******` | Files: `lib/ration-desk.ts` | Done when: test `R9-a` passes in `npm test`
- [ ] 3 (R1, R2, R3, R4, R5, R6, R10): Initialize isolated desk state in `createRationDesk(saved?)`, `getFamily`, `getData`, and input validations for name, CNIC, phone, area, members, and income | Files: `lib/ration-desk.ts` | Done when: tests `R1-a` through `R6-b` and `R10-a` pass in `npm test`
- [ ] 4 (R7, R8): Implement duplicate-CNIC refusal and exact income-per-person eligibility status (`eligible`, `review`, `not_eligible`) in `registerFamily` | Files: `lib/ration-desk.ts` | Done when: all 20 tests in `tests/01-families.test.ts` and `tests/setup.test.ts` pass
- [ ] 5 (R9, R10): Build `localStorage` helper, shared navigation menu, and the `/families` registration and masked family list screen | Files: `lib/storage.ts`, `app/components/Nav.tsx`, `app/families/page.tsx`, `app/page.tsx` | Done when: registering valid/invalid families works in the browser, CNICs are masked everywhere, and families persist after page refresh
- [ ] Last: run `npm test` and `npm run build`, set the spec status to Done | Done when: both are green
