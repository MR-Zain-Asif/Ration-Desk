# Spec: Desk overview, family search, and distribution history

- Feature: 07 Desk Dashboard & Search
- Status: Done

> A spec says WHAT and WHY. Do not write code, file names or libraries here.

## 1. Goal
As the number of registered families and monthly distributions grows, volunteers need a quick home overview showing live counts (registered families, eligible families, pending reviews, low-stock alerts, and families served this month), plus search/filtering on the Families screen and a recent distribution history list on the Distribution screen.

## 2. User stories
- As a desk volunteer, I want to see live summary counts and low-stock warnings on the home screen, so that I immediately know the desk's status when opening the app.
- As a desk volunteer, I want to search families by name or masked CNIC and filter by area or status, so that I can find a household quickly without scrolling the full list.
- As a desk volunteer, I want to see recent ration slips on the Distribution screen, so that I can confirm which families already collected their monthly ration.

## 3. Rules
- U1: The home screen displays live counts for total registered families, eligible families, review families, low-stock items, and families served in the current calendar month.
- U2: The Families screen supports filtering by name or masked CNIC text, by area, and by eligibility status (`eligible`, `review`, `not_eligible`), while always keeping CNICs masked.
- U3: The Distribution screen displays a list of issued ration slips (slip number, family name, masked CNIC, area, date, and package size) newest first.

## 4. Acceptance criteria
- U1-a: Given 3 registered families (2 `eligible`, 1 `review`), 2 low-stock items, and 1 distribution in the current month, when a signed-in volunteer opens the home screen, then the summary cards show `3`, `2`, `1`, `2`, and `1` respectively.
- U2-a: Given families in `Orangi` and `Malir`, when the volunteer filters by area `Orangi` or searches `"Rashid"`, then only matching families appear with masked CNICs.
- U3-a: Given slips `SLIP-0001` and `SLIP-0002` were issued, when viewing the Distribution screen, then both slips appear newest first with masked CNICs.

## 5. Edge cases
- Empty database: all summary counts show `0` and lists show a clean empty message.
- Search with no matches: shows `"No matching families found."` without hiding the registration form.

## 6. Not included
- Editing or deleting families or slips

## 7. Questions and client answers
| Question | Client's answer |
|---|---|
| Should search ever expose a full unmasked CNIC? | No. Even when searching, only masked CNICs are displayed on screen. |

## 8. Change log
- v1 (2026-12-12): first version
