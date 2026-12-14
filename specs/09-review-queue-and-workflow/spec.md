# Spec: Supervisor review queue, approve-to-distribute workflow, and stock capacity

- Feature: 09 Review Queue & Desk Workflow
- Status: Done

> A spec says WHAT and WHY. Do not write code, file names or libraries here.

## 1. Goal
When a family falls in the `review` range (Rs 8,001 to Rs 12,000 per person), volunteers cannot issue ration until a supervisor approves the family. Finding review cases in a long table and then switching manually to Distribution is slow. This feature adds a dedicated Supervisor Review Queue where supervisors inspect income-per-person details, approve `review` families into `eligible`, and jump straight into Distribution with that family pre-selected—plus a one-click Give Ration shortcut from Families and a live package-capacity indicator on Stock.

## 2. User stories
- As a supervisor, I want a dedicated Review Queue showing every pending `review` family with its exact income per person, so that I can decide and approve borderline cases quickly.
- As a supervisor, I want an **Approve & Give Ration** action that promotes a `review` family to `eligible` and opens Distribution with that family already selected, so that the family receives its ration immediately.
- As a volunteer, I want a **Give Ration** shortcut on eligible families and a live Small/Large package capacity count on Stock, so that daily distribution is fast and predictable.

## 3. Rules
- U8: The Review Queue lists only registered families whose status is `review` (in registration order), displaying Name, Masked CNIC, Area, Members, Monthly Income, and Income per Person.
- U9: Only a `supervisor` can approve a `review` family (refusing `volunteer` requests on the server with `403`); approving promotes the family to `eligible` so it can immediately proceed to Distribution with that family pre-selected using a masked CNIC (`42101-*******-1`) and without exposing the raw CNIC in the browser address bar.
- U10: Unserved `eligible` families on the Families screen offer a direct shortcut to open Distribution with their family pre-selected using a masked CNIC (`42101-*******-1`) and without exposing the raw CNIC in the URL.
- U11: The Stock screen calculates and displays how many complete `Small` packages and `Large` packages can be assembled from current stock (limited by the scarcest item).

## 4. Acceptance criteria
- U8-a: Given 3 registered families (`Rashid` eligible, `Kamran` review with 4 members and Rs 40,000, `Tariq` not eligible), when listing the Review Queue, then only `Kamran` appears with Rs `10,000` per person.
- U9-a: Given `Kamran` (`42101-7777777-1`) is in `review`, when a supervisor approves `Kamran` and proceeds to Distribution, then `Kamran` becomes `eligible`, appears as unserved eligible for the month, and can immediately receive a ration slip.
- U10-a: Given `Rashid` (`42101-1111111-1`) is `eligible` and unserved in `2026-12`, when opening Distribution with `42101-1111111-1` pre-selected, then the readiness preview loads immediately for `Rashid`.
- U11-a: Given stock is `flour: 25, rice: 15, sugar: 6, oil: 4, daal: 10`, when calculating package capacity, then the desk can assemble `2` complete Small packages (limited by `flour` 25/10 = 2 and `oil` 4/2 = 2) and `1` complete Large package (limited by `flour` 25/20 = 1 and `oil` 4/4 = 1).

## 5. Edge cases
- Zero stock in any single item (`oil: 0` while `flour: 200`): both Small and Large package capacities are `0`.
- Empty Review Queue: displays `"No families currently pending review."` cleanly.
- Volunteer opens `/review`: can view the pending list and income-per-person details, but Approve buttons are hidden and any direct server approval attempt returns `403 Forbidden`.

## 6. Not included
- Approving `not_eligible` families (income > Rs 12,000 per person remains `not_eligible`)
- Rejecting or deleting families

## 7. Questions and client answers
| Question | Client's answer |
|---|---|
| Can a supervisor approve a `review` family and distribute its ration on the same visit? | Yes. Once the supervisor approves the `review` family into `eligible`, it can immediately receive its monthly ration. |

## 8. Change log
- v1 (2026-12-13): first version
- v2 (2026-12-14): pass selected family from Review Queue and Families to Distribution via sessionStorage instead of raw CNIC query params so full CNIC never appears in URL or screen
