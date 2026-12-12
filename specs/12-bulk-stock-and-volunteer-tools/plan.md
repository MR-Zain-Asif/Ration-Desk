# Plan: Bulk multi-item stock boxes and volunteer workflow tools

- Spec: specs/12-bulk-stock-and-volunteer-tools/spec.md

## 1. Approach
Add pure helpers `getPresetBundleQuantities`, `getFamilyMonthSlipMap`, and `getTodayDistributionStats` to `lib/distribution-helpers.ts`, write unit tests in `tests/12-bulk-stock-and-volunteer-tools.test.ts`, and update `app/stock/page.tsx`, `app/families/page.tsx`, `app/distribution/page.tsx`, `app/report/page.tsx`, and `app/page.tsx` while keeping `lib/ration-desk.ts` 100% intact.

## 2. Files
| File | New or changed | What it does |
|---|---|---|
| `lib/distribution-helpers.ts` | changed | Adds `getPresetBundleQuantities`, `getFamilyMonthSlipMap`, and `getTodayDistributionStats` |
| `tests/12-bulk-stock-and-volunteer-tools.test.ts` | new | Vitest unit tests for `U17-a`, `U18-a`, `U20-a`, and `U21-a` |
| `app/stock/page.tsx` | changed | 5 side-by-side item boxes, quick bundle presets, and target progress bars |
| `app/families/page.tsx` | changed | Shows this month's slip badge (`SLIP-XXXX` or `Not served`) per family |
| `app/distribution/page.tsx` | changed | Adds Today's Volunteer Summary card (total, Small, Large) |
| `app/report/page.tsx` | changed | Adds Copy Unserved List button (with masked CNICs only) |
| `app/page.tsx` | changed | Adds Volunteer vs Supervisor Role Guide card |

## 3. Data
Uses existing `DeskData` and `POST /api/stock`.

## 4. Functions
| Function | Input | Output | Rules |
|---|---|---|---|
| `getPresetBundleQuantities(kind, count)` | `"small" \| "large"`, `count: number` | `Record<Item, number>` | U18 |
| `getFamilyMonthSlipMap(data, month)` | `DeskData \| undefined`, `month: string` | `Record<string, string>` (`cnic -> slip`) | U20 |
| `getTodayDistributionStats(data, todayIso)` | `DeskData \| undefined`, `todayIso: string` | `{ totalToday, smallToday, largeToday }` | U21 |

## 5. Screens
- Stock: 5-box bulk entry grid + 3 preset buttons + table progress bars.
- Families: `This month` column showing slip badge.
- Distribution: Today's Volunteer Summary cards.
- Report: Copy Unserved List button.
- Home: Volunteer & Supervisor Role Guide card.

## 6. Test plan
| Test name | Checks criterion | Test file |
|---|---|---|
| `U17-a: bulk stock entry skips blank items and validates positive integers` | U17-a | `tests/12-bulk-stock-and-volunteer-tools.test.ts` |
| `U18-a: getPresetBundleQuantities returns exact 10 Small and 10 Large totals` | U18-a | `tests/12-bulk-stock-and-volunteer-tools.test.ts` |
| `U20-a: getFamilyMonthSlipMap maps served CNICs to slip numbers for the month` | U20-a | `tests/12-bulk-stock-and-volunteer-tools.test.ts` |
| `U21-a: getTodayDistributionStats counts today's total, Small, and Large slips` | U21-a | `tests/12-bulk-stock-and-volunteer-tools.test.ts` |

## 7. Risks
- Ensure sequential `POST /api/stock` calls in bulk submit stop on error and display the exact failing item's message.
