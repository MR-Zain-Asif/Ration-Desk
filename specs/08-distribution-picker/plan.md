# Plan: Distribution CNIC picker popup, readiness preview, and stock health badges

- Spec: specs/08-distribution-picker/spec.md

## 1. Approach
Add a small pure helper module `lib/distribution-helpers.ts` (`getUnservedEligibleFamilies` and `filterPickerFamilies`) that reads `DeskData` via `createRationDesk(data).getMonthlyReport(month)` so `lib/ration-desk.ts` stays 100% unchanged for hidden tests. Build the interactive CNIC popup picker, package-readiness preview, and Copy/Print slip actions in `app/distribution/page.tsx`, and add the target threshold + `LOW`/`OK` badge column to `app/stock/page.tsx`.

## 2. Files
| File | New or changed | What it does |
|---|---|---|
| `lib/distribution-helpers.ts` | new | Pure helpers `getUnservedEligibleFamilies` and `filterPickerFamilies` for the distribution popup |
| `tests/08-distribution-picker.test.ts` | new | Vitest unit tests covering `U4-a`, `U4-b`, and `U5-a` |
| `app/distribution/page.tsx` | changed | Interactive CNIC popup picker, package readiness preview, Copy Slip # and Print Slip buttons |
| `app/stock/page.tsx` | changed | Adds minimum target (5 Large packages) and `LOW`/`OK` badge column |

## 3. Data
Uses existing `DeskData`, `Family`, `LOW_STOCK_THRESHOLDS`, `SMALL_PACKAGE`, and `LARGE_PACKAGE`.

## 4. Functions
| Function | Input | Output | Rules |
|---|---|---|---|
| `getUnservedEligibleFamilies(data, month)` | `DeskData \| undefined`, `month: string` | `Family[]` of unserved eligible families for `month` | U4 |
| `filterPickerFamilies(families, query)` | `Family[]`, `query: string` | Filtered `Family[]` matching name, area, or masked/raw CNIC prefix | U4 |
| `getPackageReadiness(members, stock)` | `members: number`, `stock: Record<Item, number>` | `{ size: "Small" \| "Large", items: Array<{ item, needed, available, short }> }` | U5 |

## 5. Screens
- **Distribution (`/distribution`)**: Focusing/typing in the CNIC box opens a floating popup list of unserved eligible families (`Name · Masked CNIC · Area · Small/Large`); clicking a family stores the selected CNIC internally while displaying only `maskCnic(family.cnic)` (`42101-*******-1`) inside the input box and closes the popup. Below the form, a Package Readiness card previews required amounts vs available stock. Issued slip cards include **Copy Slip #** and **Print Slip** buttons.
- **Stock (`/stock`)**: Stock table includes **Min target** (`100, 50, 20, 20, 20`) and **Status** (`LOW` / `OK`).

## 6. Test plan
| Test name | Checks criterion | Test file |
|---|---|---|
| `U4-a: getUnservedEligibleFamilies excludes served, review, and not_eligible families for selected month` | U4-a | `tests/08-distribution-picker.test.ts` |
| `U4-b: filterPickerFamilies matches by name, area, or masked CNIC` | U4-b | `tests/08-distribution-picker.test.ts` |
| `U5-a: getPackageReadiness flags items where stock is below package requirement` | U5-a | `tests/08-distribution-picker.test.ts` |

## 7. Risks
- Clicking an item inside the popup before `onBlur` closes it: use `onMouseDown={(e) => { e.preventDefault(); selectFamily(f.cnic); }}` so selection fires reliably before blur.
