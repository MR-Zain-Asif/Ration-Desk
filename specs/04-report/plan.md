# Plan: View and download the monthly report

- Spec: specs/04-report/spec.md

> A plan says HOW. Do not add new rules here. If a rule is missing, add it to the spec first.

## 1. Approach
Implement `getMonthlyReport(month)` inside `lib/ration-desk.ts` conforming strictly to the `MonthlyReport` contract (`familiesServed`, `byArea`, `stockUsed`, and `notServed` containing registered CNICs of unserved `eligible` families in registration order). Create a pure CSV formatter `buildMonthlyReportCsv(month, report, getFamily)` in `lib/csv.ts` that resolves each `notServed` CNIC via `getFamily(cnic)` and `maskCnic(cnic)`, escapes CSV cells safely, and ensures raw CNICs never appear in the exported file. Build `app/report/page.tsx` with a `<input type="month">` picker, summary cards/tables, masked unserved list, and **Download CSV** button.

## 2. Files
| File | New or changed | What it does |
|---|---|---|
| `lib/ration-desk.ts` | changed | Implements `getMonthlyReport(month)` returning `MonthlyReport` for `"YYYY-MM"` |
| `lib/csv.ts` | new | Pure `buildMonthlyReportCsv` helper formatting the monthly report with masked CNICs for Excel |
| `tests/04-report.test.ts` | new | Vitest unit tests covering all acceptance criteria `R22-a` through `R26-a` |
| `app/report/page.tsx` | new | Monthly report screen with month picker, summary tables, unserved eligible list, and CSV download |

## 3. Data
`desk.getMonthlyReport("2026-12")` returns the exact `MonthlyReport` shape from `lib/ration-desk.ts`:
```json
{
  "familiesServed": 2,
  "byArea": {
    "Naya Nazimabad": 0,
    "Orangi": 1,
    "Korangi": 0,
    "Lyari": 1,
    "Malir": 0
  },
  "stockUsed": {
    "flour": 30,
    "rice": 15,
    "sugar": 6,
    "oil": 6,
    "daal": 6
  },
  "notServed": ["42101-1111111-1", "42101-3333333-1"]
}
```
Note on contract vs display: `lib/ration-desk.ts` specifies `notServed: string[] // CNICs of eligible families not served in this month, in the order they were registered`. Both `app/report/page.tsx` and `lib/csv.ts` look up each CNIC via `desk.getFamily(cnic)` and format its CNIC via `maskCnic(cnic)` so only Name and Masked CNIC ever appear on screen or in CSV files.

## 4. Functions
| Function | Input | Output | Rules |
|---|---|---|---|
| `desk.getMonthlyReport(month)` | `month: string` (`"YYYY-MM"`) | `MonthlyReport` (`familiesServed`, `byArea`, `stockUsed`, `notServed`) | R22, R23, R24, R25 |
| `buildMonthlyReportCsv(month, report, lookupFamily)` | `month: string`, `report: MonthlyReport`, `lookupFamily: (cnic: string) => Family \| undefined` | UTF-8 CSV string with quoted values and masked CNICs | R9, R26 |

## 5. Screens
- **Monthly report screen (`app/report/page.tsx`)**:
  - **Month picker**: `<input type="month">` defaulting to the current `YYYY-MM`.
  - **Summary metric**: Total families served in the chosen month.
  - **By-area table**: All 5 areas (`AREAS`) and their served counts (including `0`).
  - **Stock-used table**: All 5 items (`ITEMS`), quantities used in that month (including `0`), and units (`kg` / `litres`).
  - **Unserved eligible families table**: Name and Masked CNIC (`maskCnic`) for every CNIC in `report.notServed` (or an empty-state message if all eligible families were served).
  - **Download CSV button**: Generates a `Blob` (`text/csv;charset=utf-8;`) from `buildMonthlyReportCsv` and downloads `ration-report-YYYY-MM.csv`.

## 6. Test plan
| Test name | Checks criterion | Test file |
|---|---|---|
| `R22-a: familiesServed counts only rations in the selected YYYY-MM month` | R22-a | `tests/04-report.test.ts` |
| `R22-b: familiesServed is 0 for a month with no distributions` | R22-b | `tests/04-report.test.ts` |
| `R23-a: byArea counts served families per area and shows 0 for unserved areas` | R23-a | `tests/04-report.test.ts` |
| `R24-a: stockUsed sums delivered packages for the selected month only` | R24-a | `tests/04-report.test.ts` |
| `R24-b: empty month returns 0 across all 5 stock items and all 5 areas` | R24-b | `tests/04-report.test.ts` |
| `R25-a: notServed lists only unserved eligible families in registration order` | R25-a | `tests/04-report.test.ts` |
| `R26-a: CSV export contains matching numbers and masked CNICs without raw CNICs` | R26-a | `tests/04-report.test.ts` |

## 7. Risks
- **Exposing raw CNICs in CSV or UI**: `report.notServed` holds raw CNICs to satisfy the `lib/ration-desk.ts` TypeScript contract for hidden tests, so `buildMonthlyReportCsv` and `app/report/page.tsx` must always pass every CNIC through `maskCnic(cnic)`. Test `R26-a` asserts `expect(csv).not.toContain("42101-1111111-1")` directly.
- **CSV column shifting in Excel**: Escape double quotes (`""`) and wrap text fields (like head-of-family names and area names) in quotes; prepend UTF-8 BOM if needed so Excel opens characters cleanly.
