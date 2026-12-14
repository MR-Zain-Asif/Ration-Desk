# Plan: Supervisor review queue, approve-to-distribute workflow, and stock capacity

- Spec: specs/09-review-queue-and-workflow/spec.md

## 1. Approach
Add pure helper functions `getReviewFamilies(data)` and `getPackageCapacity(stock)` to `lib/distribution-helpers.ts` (keeping `lib/ration-desk.ts` 100% intact for hidden tests). Build `app/review/page.tsx` showing all `review` families with Income/Person, **Approve**, and **Approve & Give Ration** (which calls `POST /api/families/approve` and routes to `/distribution?cnic=...`). Update `app/components/Nav.tsx` with the Review Queue link, update `app/families/page.tsx` with a **Give Ration** link for unserved eligible families, update `app/distribution/page.tsx` to pre-fill `cnic` from `window.location.search`, and update `app/stock/page.tsx` to display Small/Large package capacity.

## 2. Files
| File | New or changed | What it does |
|---|---|---|
| `lib/distribution-helpers.ts` | changed | Adds `getReviewFamilies(data)` and `getPackageCapacity(stock)` |
| `tests/09-review-queue.test.ts` | new | Vitest unit tests covering `U8-a`, `U9-a`, and `U11-a` |
| `app/review/page.tsx` | new | Supervisor Review Queue screen with Approve and Approve & Give Ration actions |
| `app/components/Nav.tsx` | changed | Adds link to `/review` |
| `app/families/page.tsx` | changed | Adds **Give Ration** shortcut link on eligible rows |
| `app/distribution/page.tsx` | changed | Reads `?cnic=` query param on mount to pre-select a family |
| `app/stock/page.tsx` | changed | Displays live Small & Large package capacity card |

## 3. Data
Uses existing `DeskData`, `Family`, `SMALL_PACKAGE`, and `LARGE_PACKAGE`.

## 4. Functions
| Function | Input | Output | Rules |
|---|---|---|---|
| `getReviewFamilies(data)` | `DeskData \| undefined` | `Array<Family & { incomePerPerson: number }>` | U8 |
| `getPackageCapacity(stock)` | `Record<Item, number>` | `{ small: number; large: number }` | U11 |

## 5. Screens
- **Review Queue (`/review`)**: Lists `review` families with Name, Masked CNIC, Area, Members, Income, Income/Person, and (for supervisors) **Approve** + **Approve & Give Ration** buttons (passing selection via `sessionStorage`, never in URL).
- **Families (`/families`)**: Adds **Give Ration** button that stores selection in `sessionStorage` and routes to `/distribution` without exposing raw CNIC in the URL.
- **Distribution (`/distribution`)**: Reads pending selection from `sessionStorage` on mount and displays only `maskCnic(...)` in the input box.
- **Stock (`/stock`)**: Shows `Can make: X Small packages | Y Large packages`.

## 6. Test plan
| Test name | Checks criterion | Test file |
|---|---|---|
| `U8-a: getReviewFamilies returns only review families with exact incomePerPerson` | U8-a | `tests/09-review-queue.test.ts` |
| `U9-a: approving a review family makes it appear in getUnservedEligibleFamilies` | U9-a | `tests/09-review-queue.test.ts` |
| `U11-a: getPackageCapacity returns min whole Small and Large packages across all 5 items` | U11-a | `tests/09-review-queue.test.ts` |

## 7. Risks
- Reading `?cnic=` in `app/distribution/page.tsx` inside `useEffect` via `window.location.search` avoids Next.js static prerendering `useSearchParams` Suspense errors.
