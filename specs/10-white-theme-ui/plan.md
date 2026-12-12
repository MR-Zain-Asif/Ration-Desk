# Plan: Pure white theme UI and dedicated hero section

- Spec: specs/10-white-theme-ui/spec.md

## 1. Approach
Define a cohesive pure-white design system in `app/globals.css` (CSS variables, `.hero`, `.card`, `.form-grid-2`, `.slip-card`, `.user-pill`, `.btn-*`, `.badge-*`, `.table-wrap`, `.stats-grid`, `.alert-*`, `@media print`), wrap the app in a clean container in `app/layout.tsx`, upgrade `app/components/Nav.tsx` into a crisp white top bar with brand mark and role pill, build the dedicated Hero section + live stats + workflow cards in `app/page.tsx`, and apply the shared white-theme classes across `families`, `review`, `stock`, `distribution`, `report`, `login`, and `signup`.

## 2. Files
| File | New or changed | What it does |
|---|---|---|
| `app/globals.css` | changed | Pure white theme tokens, Hero layout, cards, buttons, badges, tables, and print styles |
| `app/layout.tsx` | changed | Clean white page shell |
| `app/components/Nav.tsx` | changed | Branded white top navigation bar with active link styling and user role pill |
| `app/page.tsx` | changed | Dedicated Hero section, live overview stats, and 4-step desk workflow |
| `app/families/page.tsx` | changed | White-theme cards, filters, badges, and table polish |
| `app/review/page.tsx` | changed | White-theme review queue table and action buttons |
| `app/stock/page.tsx` | changed | White-theme stock cards, capacity banner, and status badges |
| `app/distribution/page.tsx` | changed | White-theme distribution form, popup picker, readiness card, and printable slip |
| `app/report/page.tsx` | changed | White-theme monthly report cards and tables |
| `app/login/page.tsx` | changed | Centered white auth card |
| `app/signup/page.tsx` | changed | Centered white auth card |

## 3. Data
No data schema changes.

## 4. Functions
No business-rule changes.

## 5. Screens
Pure white theme across all 8 pages with a dedicated Hero section on `/`.

## 6. Test plan
| Test name | Checks criterion | Test file |
|---|---|---|
| `U12-a` / `U13-a` | `npm test` (71/71) + `npm run build` + visual check | — |

## 7. Risks
- Preserve all existing element labels, placeholders, and button text so every existing interaction remains intuitive.
