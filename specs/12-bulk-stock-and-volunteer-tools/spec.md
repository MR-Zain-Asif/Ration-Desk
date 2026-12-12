# Spec: Bulk multi-item stock boxes and volunteer workflow tools

- Feature: 12 Bulk Stock & Volunteer Tools
- Status: Checked

> A spec says WHAT and WHY. Do not write code, file names or libraries here.

## 1. Goal
Volunteers receiving a delivery truck had to select each of the 5 items one by one from a dropdown, and lacked quick daily summaries, instant served-this-month indicators on the family list, and a clear role guide. This feature replaces the single-item dropdown with 5 side-by-side item entry boxes, adds quick restock presets and stock health bars, and equips volunteers with daily distribution stats, monthly slip status badges, unserved follow-up copy, and a role permissions guide.

## 2. User stories
- As a volunteer, I want 5 labeled number boxes (Flour, Rice, Sugar, Oil, Daal) side-by-side so I can type incoming stock quantities and save them all at once without switching a dropdown.
- As a volunteer, I want quick bundle presets (such as 10 Small packages or 10 Large packages) and stock health progress bars, so that restocking and checking inventory takes seconds.
- As a volunteer, I want to see which families already received ration this month directly in the Families table, see today's distribution summary, copy the unserved follow-up list, and see my exact permissions clearly.

## 3. Rules
- U17: The Stock form displays all 5 items (flour, rice, sugar, oil, daal) with each item's name, unit, and number box so volunteers can fill any combination of items and submit them together; blank boxes are skipped, while invalid numbers (0, negative, or decimals) are refused without saving.
- U18: Quick preset buttons prefill all 5 stock boxes with exact bundle totals (`+10 Small`: `100, 50, 20, 20, 20`; `+10 Large`: `200, 100, 40, 40, 40`; `Fill Low to Target`: exact `target - current` for low items).
- U19: Each item in the Stock table displays a visual progress bar comparing current stock against the 5-Large-package minimum target (`100, 50, 20, 20, 20`).
- U20: The Families table shows whether each family has already received ration in the current calendar month (showing its slip number when served, or `Not served` when unserved).
- U21: The Distribution screen displays Today's Volunteer Summary showing total slips issued today, Small packages given today, and Large packages given today.
- U22: The Monthly Report screen includes a Copy Unserved List button that copies unserved eligible families (Name, Masked CNIC, Area) for volunteer follow-up without exposing raw CNICs.
- U23: The Home screen displays a clear Volunteer vs Supervisor role permissions card so volunteers know their active permissions at a glance.

## 4. Acceptance criteria
- U17-a: Given a volunteer enters `50` in `flour` and `25` in `rice` (leaving sugar, oil, daal blank), when submitting bulk stock, then only `flour` (+50) and `rice` (+25) are added.
- U18-a: Given the volunteer selects `+10 Small Packages`, when calculating bundle quantities, then the 5 boxes fill with `flour: 100, rice: 50, sugar: 20, oil: 20, daal: 20`.
- U20-a: Given `Rashid` (`42101-1111111-1`) received `SLIP-0001` on `2026-12-14` and `Sana` (`42101-2222222-1`) has not, when checking the `2026-12` slip map, then `Rashid` maps to `SLIP-0001` and `Sana` is not present.
- U21-a: Given 1 Small slip on `2026-12-14`, 1 Large slip on `2026-12-14`, and 1 Small slip on `2026-12-13`, when calculating today's stats for `2026-12-14`, then `totalToday` is `2`, `smallToday` is `1`, and `largeToday` is `1`.

## 5. Edge cases
- All 5 bulk stock boxes left empty when clicking Add Stock: shows a clear message `"Enter at least one quantity to add."` without making empty server requests.
- One box has an invalid number (such as `-5` or `2.5`): refuses that invalid entry clearly before saving.

## 6. Not included
- Editing or deleting existing slips

## 7. Questions and client answers
| Question | Client's answer |
|---|---|
| If a volunteer only brings flour and oil, should they be able to leave the other 3 stock boxes blank? | Yes. Only filled boxes should be added; blank boxes are ignored. |

## 8. Change log
- v1 (2026-12-13): first version
