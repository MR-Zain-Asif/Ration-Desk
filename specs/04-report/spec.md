# Spec: View and download the monthly report

- Feature: 04 Monthly report
- Status: Checked

> A spec says WHAT and WHY. Do not write code, file names or libraries here.

## 1. Goal
At the end of each month, nobody at the welfare desk knew how many households were helped, which Karachi areas received aid, how much stock was distributed, or which eligible families missed their ration. This feature summarizes any selected month accurately on one screen and lets volunteers download the exact same figures as a spreadsheet-ready CSV file.

## 2. User stories
- As a desk volunteer or supervisor, I want to pick a month and see total families served, families served per area, total stock used per item, and eligible families not yet served, so that we can review our monthly impact and follow up fairly.
- As a desk volunteer or supervisor, I want rations from other months excluded and empty areas or items shown as 0, so that monthly comparisons are consistent and accurate.
- As a desk volunteer or supervisor, I want to download the monthly report as a CSV file with masked CNICs, so that donors and management can open it in a spreadsheet safely without exposing private CNIC numbers.

## 3. Rules
- R22: The report counts how many families received ration during the selected calendar month (`YYYY-MM`); distributions from previous or later months do not count, and a month with no distributions shows `0`.
- R23: The report breaks down how many families received ration in each of the 5 areas (Naya Nazimabad, Orangi, Korangi, Lyari, Malir), always listing all 5 areas with `0` for any area where nobody was served.
- R24: The report totals how much of each of the 5 items (flour, rice, sugar, oil, daal) was distributed during the selected month, always listing all 5 items with `0` for any item not used.
- R25: The report identifies all registered `eligible` families who did not receive ration in the selected month, in the exact order they were registered (`review` and `not_eligible` families are excluded), and displays each unserved family's name and masked CNIC (`42101-*******-1`).
- R26: Volunteers can download the selected month's report as a CSV file containing the report month, total families served, counts for all 5 areas, quantities used for all 5 items with units, and the list of unserved eligible families (head-of-family name and masked CNIC only), opening cleanly in Excel with matching numbers.

## 4. Acceptance criteria
- R22-a: Given 2 families received ration in `2026-12` (`2026-12-05` and `2026-12-20`) and 1 family received ration in `2026-11` (`2026-11-28`), when we generate the report for `2026-12`, then total families served is `2`.
- R22-b: Given rations were distributed in `2026-12` but none in `2027-01`, when we generate the report for `2027-01`, then total families served is `0`.
- R23-a: Given 2 families in `Orangi` and 1 family in `Lyari` received ration in `2026-12` (and none in `Naya Nazimabad`, `Korangi`, or `Malir`), when we generate the report for `2026-12`, then the area totals show `Naya Nazimabad: 0`, `Orangi: 2`, `Korangi: 0`, `Lyari: 1`, and `Malir: 0`.
- R24-a: Given 1 Small package (`10, 5, 2, 2, 2`) and 1 Large package (`20, 10, 4, 4, 4`) were distributed in `2026-12` and 1 Large package was distributed in `2026-11`, when we generate the report for `2026-12`, then stock used is `flour: 30, rice: 15, sugar: 6, oil: 6, daal: 6`.
- R24-b: Given a month `2027-02` with no distributions at all, when we generate the report for `2027-02`, then stock used is `flour: 0, rice: 0, sugar: 0, oil: 0, daal: 0` and all 5 areas show `0`.
- R25-a: Given eligible families `Rashid` (`42101-1111111-1`), `Sana` (`42101-2222222-1`), and `Bilal` (`42101-3333333-1`) were registered in that order, plus a `review` family `Kamran` (`42101-4444444-1`) and a `not_eligible` family `Tariq` (`42101-5555555-1`), and only `Sana` received ration in `2026-12`, when we generate the report for `2026-12`, then the unserved list contains only `Rashid` followed by `Bilal` in registration order.
- R26-a: Given the `2026-12` report above, when a volunteer downloads the CSV for `2026-12`, then the CSV text contains the month `2026-12`, total families served (`2`), all 5 area counts, all 5 item totals with units, and the unserved eligible families with masked CNICs (`42101-*******-1`) and zero unmasked raw CNICs.

## 5. Edge cases
- Desk with zero registered families and zero stock: generating a report for any month returns `familiesServed: 0`, `0` for every area, `0` for every item, and an empty unserved list.
- Every registered eligible family was served in `2026-12`: the unserved list is empty and the screen clearly shows that all eligible families were served.
- Head-of-family name contains a comma (such as `"Ali, Ahmed"`): CSV fields are properly quoted so columns do not shift when opened in Excel.
- Family served in `2026-11` but not yet served in `2026-12`: appears as served in `2026-11` and appears in the unserved eligible list for `2026-12`.

## 6. Not included
- Multi-month or annual chart comparisons
- PDF export or direct email sending
- Filtering the report by volunteer name

## 7. Questions and client answers
| Question | Client's answer |
|---|---|
| Should rations from last month or next month affect the selected month's numbers? | No. Only rations whose date falls inside the selected `YYYY-MM` month count toward `familiesServed`, `byArea`, and `stockUsed`, or remove a family from `notServed`. |
| Should `review` or `not_eligible` families appear in the "not served" list? | No. Only `eligible` families who did not get ration in that month appear in `notServed`, in the order they were registered. |
| What exact sections should the downloaded CSV contain, and how should CNICs appear in it? | Include the report month, total families served, a breakdown of all 5 areas, a breakdown of all 5 stock items used with units, and the unserved eligible families showing Name and Masked CNIC (never show a raw CNIC inside the CSV). |

## 8. Change log
- v1 (2026-12-12): first version
