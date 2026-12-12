# Spec: Restock prefill, slips history CSV, and area coverage summary

- Feature: 11 Restock & Audit Export
- Status: Checked

> A spec says WHAT and WHY. Do not write code, file names or libraries here.

## 1. Goal
Volunteers need quick guidance on how much stock to order when items fall below the 5-Large-package minimum, a way to export the full ration slip log for audits, and a visual area-coverage breakdown on the Monthly Report screen.

## 2. User stories
- As a volunteer, I want to see how many units are needed to reach the minimum target for any low-stock item and prefill the restock form in one click, so that restocking is fast and mistake-free.
- As a supervisor, I want to download the full ration slip history as a CSV file with masked CNICs, so that audit logs can be reviewed in Excel.
- As a supervisor, I want to see registered eligible families vs served families per area on the Monthly Report, so that underserved neighborhoods are obvious at a glance.

## 3. Rules
- U14: For every item below its 5-Large-package minimum (`100, 50, 20, 20, 20`), the Stock screen shows the exact units needed (`target - current`) and offers a one-click Prefill action; items at or above target need `0`.
- U15: The Distribution screen provides a Download Slips CSV button exporting Slip #, Family Name, Masked CNIC, Area, Date, Package Size, and item quantities, never exposing raw CNICs.
- U16: The Monthly Report shows each of the 5 areas' served count alongside its total registered eligible families and coverage percentage.

## 4. Acceptance criteria
- U14-a: Given `flour` is `30` kg (target `100`) and `rice` is `50` kg (target `50`), when calculating restock needed, then `flour` needs `70` and `rice` needs `0`.
- U15-a: Given `SLIP-0001` for `Rashid` (`42101-1111111-1`) on `2026-12-14`, when building the slips CSV, then it contains `SLIP-0001`, `Rashid`, and `42101-*******-1`, and never contains `42101-1111111-1`.
- U16-a: Given 2 eligible families in `Orangi` with 1 served in `2026-12`, and 0 in `Malir`, when calculating area coverage for `2026-12`, then `Orangi` shows `1 / 2 (50%)` and `Malir` shows `0 / 0 (0%)`.

## 5. Edge cases
- No slips issued yet: the Download Slips CSV button is disabled or exports headers cleanly.
- Area with 0 eligible families: coverage percentage is `0%` (never `NaN`).

## 6. Not included
- Automatic supplier purchase orders

## 7. Questions and client answers
| Question | Client's answer |
|---|---|
| Should the slips history CSV ever include raw CNICs? | No. Always mask every CNIC as `42101-*******-1`. |

## 8. Change log
- v1 (2026-12-13): first version
