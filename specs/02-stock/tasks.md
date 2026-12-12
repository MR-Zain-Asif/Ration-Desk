# Tasks: Manage ration stock and low-stock warnings

- Plan: specs/02-stock/plan.md

> Each task takes 30 minutes or less. Write tests before code. Tick [x] only when the check passes.

- [ ] 1 (R11, R12, R13, R14, R15): Write failing unit tests for all acceptance criteria (`R11-a` to `R15-a`) in `tests/02-stock.test.ts` | Files: `tests/02-stock.test.ts` | Done when: `npm test` runs `tests/02-stock.test.ts` and the new stock tests fail
- [ ] 2 (R11, R12, R15): Implement `getStock()`, `addStock(item, quantity)` validation (known item, positive integer `>= 1`), and `stock` persistence in `createRationDesk` / `getData` | Files: `lib/ration-desk.ts` | Done when: tests `R11-a`, `R12-a` to `R12-e`, and `R15-a` pass
- [ ] 3 (R13, R14): Define Small and Large package amounts and implement `getLowStockItems()` for `< 5` Large packages (`100, 50, 20, 20, 20`) | Files: `lib/ration-desk.ts` | Done when: all tests in `tests/02-stock.test.ts` and `tests/01-families.test.ts` pass
- [ ] 4 (R11, R12, R13, R14): Build the `/stock` screen with add-stock form, stock table with units (`kg`/`litres`), low-stock warning banner, Small/Large package reference table, and `localStorage` sync | Files: `app/stock/page.tsx` | Done when: adding stock updates the table, the low-stock warning shows below threshold and hides at/above threshold, and stock stays after page refresh
- [ ] Last: run `npm test` and `npm run build`, set the spec status to Done | Done when: both are green
