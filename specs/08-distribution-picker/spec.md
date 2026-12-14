# Spec: Distribution CNIC picker popup, readiness preview, and stock health badges

- Feature: 08 Distribution Picker & Desk Enhancements
- Status: Done

> A spec says WHAT and WHY. Do not write code, file names or libraries here.

## 1. Goal
Typing a 15-character CNIC manually on distribution day is slow and error-prone for volunteers. This feature adds an instant popup picker inside the Distribution CNIC field showing eligible families who have not yet received ration in the selected month, a live package-readiness preview before submitting, one-click slip copy/print, and clear low-stock health badges on the Stock screen.

## 2. User stories
- As a desk volunteer, I want a popup list of unserved eligible families to appear when I click or type in the Distribution CNIC box, so that I can pick a family in one click instead of typing its full CNIC.
- As a desk volunteer, I want to see which package (`Small` or `Large`) a selected family needs and whether any stock item is short before clicking Give ration, so that I can spot shortages immediately.
- As a desk volunteer, I want to copy or print an issued ration slip and see clear `LOW` / `OK` status badges next to each item on the Stock screen, so that daily distribution and restocking are faster.

## 3. Rules
- U4: Focusing or typing in the Distribution CNIC input opens a popup list of `eligible` families who have not received ration in the selected date's calendar month (`YYYY-MM`), filtering by name, area, or masked CNIC while always displaying masked CNICs (`42101-*******-1`) both in the popup and inside the CNIC input box after selection (never revealing the full CNIC on screen) and keeping manual CNIC entry available.
- U5: Selecting or typing a registered eligible family shows a live preview of their required `Small` or `Large` package amounts alongside current stock, highlighting any insufficient item before submission.
- U6: Every issued ration slip card provides a one-click Copy Slip Number action and Print Slip action.
- U7: The Stock table displays each item's minimum target (5 Large packages: `100, 50, 20, 20, 20`) and a `LOW` or `OK` status badge.

## 4. Acceptance criteria
- U4-a: Given eligible families `Rashid` (`42101-1111111-1`) and `Sana` (`42101-2222222-1`) plus a `review` family `Kamran` (`42101-3333333-1`), and only `Sana` received ration in `2026-12`, when we list unserved eligible families for `2026-12`, then only `Rashid` is returned; when switching the date to `2027-01`, both `Rashid` and `Sana` appear.
- U4-b: Given unserved eligible families `Rashid` (`Orangi`) and `Bilal` (`Malir`), when the volunteer filters the popup by `"Orangi"` or `"Rashid"`, then only `Rashid` matches and the popup displays masked CNIC `42101-*******-1`.
- U5-a: Given `Rashid` (4 members -> `Small`) is selected when `flour` stock is `5` kg (less than `10` kg needed), when viewing the readiness preview, then `flour` is flagged as short (`5 / 10`).
- U6-a: Given `SLIP-0001` is issued, when the volunteer clicks Copy Slip Number or Print Slip, then the slip number is copied or the browser print dialog opens.
- U7-a: Given `flour` is `99` kg (below `100` kg) and `rice` is `50` kg (at `50` kg), when viewing the Stock table, then `flour` shows `LOW` and `rice` shows `OK`.

## 5. Edge cases
- All eligible families in the selected month have already been served: the popup shows `"All eligible families have already received ration this month."` while still letting the volunteer type any CNIC manually.
- Clicking outside the CNIC box or pressing Escape closes the popup cleanly.

## 6. Not included
- Changing any core validation rule in R1–R26

## 7. Questions and client answers
| Question | Client's answer |
|---|---|
| Should the Distribution CNIC popup ever show `review` or `not_eligible` families? | No. Only `eligible` families who have not yet received ration in the selected month appear in the popup. |

## 8. Change log
- v1 (2026-12-12): first version
- v2 (2026-12-14): display masked CNIC inside the Distribution input box when picking a family and never expose raw CNIC in the URL bar
