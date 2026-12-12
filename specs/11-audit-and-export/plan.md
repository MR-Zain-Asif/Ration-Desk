# Plan: Restock prefill, slips history CSV, and area coverage summary

- Spec: specs/11-audit-and-export/spec.md

## 1. Approach
Add pure helpers `getRestockNeeded(stock)`, `buildDistributionHistoryCsv(data)`, and `getAreaCoverageSummary(data, month)` to `lib/distribution-helpers.ts`, test all 3 in `tests/11-audit-and-export.test.ts`, and wire them into `app/stock/page.tsx`, `app/distribution/page.tsx`, and `app/report/page.tsx`.

## 2. Files
| File | New or changed | What it does |
|---|---|---|
| `lib/distribution-helpers.ts` | changed | Adds `getRestockNeeded`, `buildDistributionHistoryCsv`, and `getAreaCoverageSummary` |
| `tests/11-audit-and-export.test.ts` | new | Vitest unit tests for `U14-a`, `U15-a`, and `U16-a` |
| `app/stock/page.tsx` | changed | Adds Restock needed column + one-click Prefill button |
| `app/distribution/page.tsx` | changed | Adds Download Slips CSV button above Recent ration slips |
| `app/report/page.tsx` | changed | Adds area coverage progress bars and eligible-vs-served ratios |

## 3. Data
Uses existing `DeskData` and `LOW_STOCK_THRESHOLDS`.

## 4. Functions
| Function | Input | Output | Rules |
|---|---|---|---|
| `getRestockNeeded(stock)` | `Record<Item, number>` | `Record<Item, number>` | U14 |
| `buildDistributionHistoryCsv(data)` | `DeskData \| undefined` | UTF-8 CSV string with masked CNICs | U15 |
| `getAreaCoverageSummary(data, month)` | `DeskData \| undefined`, `month: string` | `Array<{ area, served, eligibleTotal, percent }>` | U16 |

## 5. Screens
- Stock: Restock needed + Prefill button.
- Distribution: Download Slips CSV button.
- Report: Area coverage bar and `served / eligibleTotal (percent%)`.

## 6. Test plan
| Test name | Checks criterion | Test file |
|---|---|---|
| `U14-a: getRestockNeeded returns target minus current or 0 when sufficient` | U14-a | `tests/11-audit-and-export.test.ts` |
| `U15-a: buildDistributionHistoryCsv exports slip details with masked CNICs only` | U15-a | `tests/11-audit-and-export.test.ts` |
| `U16-a: getAreaCoverageSummary computes served vs eligibleTotal and handles 0 safely` | U16-a | `tests/11-audit-and-export.test.ts` |

## 7. Risks
- Ensure CSV quoting escapes commas in family names.
