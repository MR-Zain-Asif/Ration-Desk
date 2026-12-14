# Tasks: Supervisor review queue, approve-to-distribute workflow, and stock capacity

- Plan: specs/09-review-queue-and-workflow/plan.md

- [x] 1 (U8, U9, U11): Write failing unit tests `U8-a`, `U9-a`, and `U11-a` in `tests/09-review-queue.test.ts` | Files: `tests/09-review-queue.test.ts`, `lib/distribution-helpers.ts` (stubs) | Done when: `npm test` runs and the new tests fail with `"Not built yet"`
- [x] 2 (U8, U11): Implement `getReviewFamilies(data)` and `getPackageCapacity(stock)` in `lib/distribution-helpers.ts` | Files: `lib/distribution-helpers.ts` | Done when: all tests in `tests/09-review-queue.test.ts` pass
- [x] 3 (U8, U9): Build `/review` page with Approve and Approve & Give Ration workflow, and add Review Queue to `Nav.tsx` | Files: `app/review/page.tsx`, `app/components/Nav.tsx` | Done when: supervisor can approve and jump to `/distribution?cnic=...`
- [x] 4 (U10, U11): Add Give Ration shortcut on `/families`, `?cnic=` pre-fill on `/distribution`, and package capacity card on `/stock` | Files: `app/families/page.tsx`, `app/distribution/page.tsx`, `app/stock/page.tsx` | Done when: end-to-end flow and capacity card work in browser
- [x] Last: run `npm test` and `npm run build`, set spec status to Done | Done when: both are green
- [x] 5 (U9, U10, R9): Pass selected family from `/review` and `/families` to `/distribution` via `sessionStorage` instead of `?cnic=` URL params | Files: `app/review/page.tsx`, `app/families/page.tsx`, `app/distribution/page.tsx` | Done when: raw CNIC never appears in URL or input box
