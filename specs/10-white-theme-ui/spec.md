# Spec: Pure white theme UI and dedicated hero section

- Feature: 10 White Theme UI & Hero Section
- Status: Done

> A spec says WHAT and WHY. Do not write code, file names or libraries here.

## 1. Goal
Volunteers use Ration Desk throughout distribution day, so every screen should look clean, bright, high-contrast, and easy to scan on a pure white theme, with a dedicated Home Hero section that highlights the desk's mission, primary actions, and live operational numbers.

## 2. User stories
- As a volunteer or supervisor, I want a clean pure-white interface with crisp cards, clear badges, and readable tables across every page, so that I can work fast without visual clutter.
- As a volunteer opening the app, I want a dedicated Hero section on the home screen with clear action buttons and live desk metrics, so that I can jump straight to registering families, reviewing borderline cases, or handing out ration.

## 3. Rules
- U12: The entire app uses a pure white background (`#ffffff`) with high-contrast dark slate text, soft card borders, two-column form grids on desktop, receipt-style ration slips, clean tables, and print-friendly slip styles, keeping all business rules and masked CNICs intact.
- U13: The Home screen features a dedicated Hero section with a title, short description, primary action buttons (Register Family, Give Ration, Review Queue), live overview metrics, and a clear 4-step workflow guide.

## 4. Acceptance criteria
- U12-a: Given any screen (`Home`, `Families`, `Review Queue`, `Stock`, `Distribution`, `Monthly Report`, `Sign in`, `Sign up`), when viewed in the browser, then all cards, forms, buttons, badges, and tables render cleanly on a pure white theme with zero horizontal overflow on desktop or mobile.
- U13-a: Given a signed-in user opens the Home screen, when the page loads, then the Hero section displays primary action buttons and live counts from the desk database.

## 5. Edge cases
- Printing an issued ration slip hides the top navigation bar so only the slip prints cleanly.

## 6. Not included
- Dark mode toggle (pure white theme only)

## 7. Questions and client answers
| Question | Client's answer |
|---|---|
| Which theme should the app use? | Pure white theme with clean cards, clear status badges, and a dedicated Hero section on the home page. |

## 8. Change log
- v1 (2026-12-13): first version
- v2 (2026-12-13): added two-column form grid, receipt-style ration slip card, and rounded user pill polish
