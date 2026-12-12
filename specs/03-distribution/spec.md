# Spec: Distribute monthly ration and issue slip numbers

- Feature: 03 Distribution day
- Status: Checked

> A spec says WHAT and WHY. Do not write code, file names or libraries here.

## 1. Goal
On distribution day, paper logs allowed some families to collect ration twice in the same month and gave volunteers no automatic check against current stock or family eligibility. This feature checks registration, eligibility, monthly history, and stock before handing out the right Small or Large ration package, deducts stock automatically, and issues a sequential slip number.

## 2. User stories
- As a desk volunteer, I want to enter a family's CNIC and date to hand out their monthly ration, so that eligible families get the exact package for their family size along with a numbered ration slip.
- As a desk volunteer, I want unregistered, ineligible, under-review, or already-served families to be refused with a plain reason, so that ration only goes to qualifying households once per calendar month.
- As a desk volunteer, I want distribution to be refused cleanly without partial deductions or wasted slip numbers when stock is short, so that inventory and slip counts stay exact.

## 3. Rules
- R16: Only families whose status is `eligible` can receive ration; families with `review` or `not_eligible` status are refused with a clear message, and stock and slip numbers do not change.
- R17: A CNIC that has not been registered at the desk is refused with a clear message, and stock and slip numbers do not change.
- R18: An eligible family can receive ration at most once per calendar month (matching year and month, such as `2026-12`); a second request in the same calendar month is refused and changes nothing, while a request in the next calendar month (even on `2027-01-01` after `2026-12-31`) is allowed.
- R19: A family of 1 to 4 members gets the Small package (`10, 5, 2, 2, 2`) and a family of 5 to 20 members gets the Large package (`20, 10, 4, 4, 4`); if any one of the 5 items has less stock than required, the entire ration is refused and nothing changes (no stock is deducted and no slip number is used).
- R20: Whenever a ration is approved, all 5 items in stock decrease immediately by the delivered package amounts (down to `0` when stock was exact, never below `0`).
- R21: Every approved ration receives the next sequential slip number formatted as `SLIP-0001`, `SLIP-0002`, `SLIP-0003`, and so on; refused attempts never consume a slip number.

Validation order when more than one rule could fail:
1. Valid date format (`YYYY-MM-DD`).
2. Registered CNIC check (R17).
3. Eligible status check (R16).
4. Once-per-calendar-month check (R18).
5. Sufficient stock across all 5 items (R19).

## 4. Acceptance criteria
- R16-a: Given a registered family with status `review` (4 members, income `40000`, CNIC `42101-1000001-1`) and full stock (`100` of every item), when a volunteer distributes ration on `2026-12-14`, then it is refused with a clear message and stock remains `100` of every item.
- R16-b: Given a registered family with status `not_eligible` (4 members, income `60000`, CNIC `42101-1000002-1`) and full stock (`100` of every item), when a volunteer distributes ration on `2026-12-14`, then it is refused with a clear message and stock remains `100` of every item.
- R17-a: Given CNIC `42101-9999999-1` is not registered and stock has `100` of every item, when a volunteer distributes ration to `42101-9999999-1` on `2026-12-14`, then it is refused as not registered and stock remains `100` of every item.
- R18-a: Given an eligible family (CNIC `42101-2000001-1`, 4 members) received ration on `2026-12-02`, when the same family requests ration again on `2026-12-28` (same calendar month `2026-12`), then it is refused as already served this month and stock and slip numbers do not change.
- R18-b: Given an eligible family (CNIC `42101-2000001-1`, 4 members) received ration on `2026-12-31`, when the same family requests ration on `2027-01-01` (next calendar month `2027-01`) with enough stock, then it succeeds and receives a new slip.
- R19-a: Given an eligible family of `4` members (at the upper limit of Small, CNIC `42101-3000001-1`) and stock of `100` for every item, when ration is distributed on `2026-12-14`, then it succeeds with the Small package (`flour: 10, rice: 5, sugar: 2, oil: 2, daal: 2`).
- R19-b: Given an eligible family of `5` members (at the lower limit of Large, CNIC `42101-3000002-1`) and stock of `100` for every item, when ration is distributed on `2026-12-14`, then it succeeds with the Large package (`flour: 20, rice: 10, sugar: 4, oil: 4, daal: 4`).
- R19-c: Given an eligible family of `5` members (needing Large: `20, 10, 4, 4, 4`) and stock is `flour: 20, rice: 10, sugar: 4, oil: 3, daal: 4` (`oil` is 1 litre short), when ration is distributed on `2026-12-14`, then it is refused for insufficient stock and all 5 stock items stay at `20, 10, 4, 3, 4`.
- R19-d: Given an eligible family of `4` members (needing Small: `10, 5, 2, 2, 2`) and stock is exactly `flour: 10, rice: 5, sugar: 2, oil: 2, daal: 2`, when ration is distributed on `2026-12-14`, then it succeeds and all 5 stock items drop cleanly to `0`.
- R20-a: Given stock starts at `flour: 50, rice: 30, sugar: 10, oil: 10, daal: 10` and an eligible family of `5` receives a Large package on `2026-12-14`, when we check stock afterwards, then stock is `flour: 30, rice: 20, sugar: 6, oil: 6, daal: 6`.
- R21-a: Given two eligible families (`42101-4000001-1` and `42101-4000002-1`) and ample stock, when both receive ration on `2026-12-14`, then the first receives slip `SLIP-0001` and the second receives slip `SLIP-0002`.
- R21-b: Given one eligible family received `SLIP-0001`, when a refused distribution attempt happens (unregistered CNIC, ineligible family, duplicate month, or short stock) and then a second eligible family receives ration, then the second eligible family receives `SLIP-0002` with no skipped number.

## 5. Edge cases
- End-of-month to start-of-month transition (`2026-12-31` followed by `2027-01-01`): treated as two distinct calendar months (`2026-12` vs `2027-01`), so the second distribution is permitted.
- Invalid date string (such as `""`, `"14-12-2026"`, or `"2026-13-40"`): refused cleanly without touching stock or consuming a slip number.
- Multiple failures at once (for example, an unregistered CNIC when stock is `0`): checks run in fixed order so the volunteer gets `"Family is not registered"` rather than `"Not enough stock"`.
- Distributing ration drops stock from `100` kg flour to `80` kg flour: the low-stock warning immediately activates on the screen because flour is now below `100` kg.

## 6. Not included
- Paper/thermal printer hardware integration (the slip is displayed on screen only)
- Partial ration packages when one item is out of stock
- Voiding or reversing a completed ration slip

## 7. Questions and client answers
| Question | Client's answer |
|---|---|
| What does "once a month" mean — 30 days apart or once per calendar month? | Once per calendar month (`YYYY-MM`). A family served on 31 December can be served again on 1 January. |
| Which check comes first if several rules fail at the same time? | Check valid date first, then whether the family is registered (R17), then whether the family is eligible (R16), then whether they already received ration this month (R18), and finally whether stock is enough (R19). |
| What should a slip number look like, and does a refused attempt use up a slip number? | Sequential numbers formatted like `SLIP-0001`, `SLIP-0002`, `SLIP-0003`. A refused attempt must never use up a slip number. |
| Can a family with status `review` take ration while waiting for supervisor review? | No. Until approved, `review` families are refused just like `not_eligible` families, with a message explaining their case is still under review. |

## 8. Change log
- v1 (2026-12-12): first version
