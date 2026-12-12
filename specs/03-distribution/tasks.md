# Tasks: Distribute monthly ration and issue slip numbers

- Plan: specs/03-distribution/plan.md

> Each task takes 30 minutes or less. Write tests before code. Tick [x] only when the check passes.

- [ ] 1 (R16, R17, R18, R19, R20, R21): Write failing unit tests for all 12 acceptance criteria (`R16-a` to `R21-b`) in `tests/03-distribution.test.ts` | Files: `tests/03-distribution.test.ts` | Done when: `npm test` runs `tests/03-distribution.test.ts` and the new distribution tests fail
- [ ] 2 (R16, R17, R18): Implement date check, registered family check, `eligible` status check, and once-per-calendar-month (`YYYY-MM`) check in `distribute(cnic, date)` | Files: `lib/ration-desk.ts` | Done when: tests `R16-a`, `R16-b`, `R17-a`, `R18-a`, and `R18-b` pass
- [ ] 3 (R19, R20, R21): Implement Small/Large package selection, atomic stock sufficiency check, stock deduction, sequential `SLIP-XXXX` generation, and `DeskData` persistence | Files: `lib/ration-desk.ts` | Done when: all tests in `tests/03-distribution.test.ts` and all earlier test suites pass
- [ ] 4 (R16, R17, R18, R19, R20, R21): Build the `/distribution` screen with CNIC box, today-by-default date picker, ration slip display with masked CNIC, refusal messages, live stock/warning updates, and `localStorage` persistence | Files: `app/distribution/page.tsx` | Done when: giving ration end-to-end from registration to slip works in the browser, stock and warnings update immediately, and data stays after refresh
- [ ] Last: run `npm test` and `npm run build`, set the spec status to Done | Done when: both are green
