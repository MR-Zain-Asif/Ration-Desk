# Tasks: View and download the monthly report

- Plan: specs/04-report/plan.md

> Each task takes 30 minutes or less. Write tests before code. Tick [x] only when the check passes.

- [ ] 1 (R22, R23, R24, R25, R26): Write failing unit tests for all 7 acceptance criteria (`R22-a` to `R26-a`) in `tests/04-report.test.ts` | Files: `tests/04-report.test.ts`, `lib/csv.ts` (stub) | Done when: `npm test` runs `tests/04-report.test.ts` and the new report and CSV tests fail
- [ ] 2 (R22, R23, R24, R25): Implement `getMonthlyReport(month)` in `lib/ration-desk.ts` calculating `familiesServed`, `byArea` (all 5 areas), `stockUsed` (all 5 items), and `notServed` (eligible CNICs in registration order) | Files: `lib/ration-desk.ts` | Done when: tests `R22-a` through `R25-a` pass in `npm test`
- [ ] 3 (R26): Implement `buildMonthlyReportCsv` with proper CSV quoting and masked CNICs (`maskCnic`) | Files: `lib/csv.ts` | Done when: test `R26-a` and all previous test suites pass in `npm test`
- [ ] 4 (R22, R23, R24, R25, R26): Build the `/report` screen with month picker, summary count, area table, stock-used table, unserved eligible families list (name + masked CNIC), and Download CSV button | Files: `app/report/page.tsx` | Done when: switching months updates all tables accurately and the downloaded CSV opens in a spreadsheet with matching numbers and masked CNICs
- [ ] Last: run `npm test` and `npm run build`, set the spec status to Done | Done when: both are green
