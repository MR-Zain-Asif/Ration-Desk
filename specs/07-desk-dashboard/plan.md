# Plan: Desk overview, family search, and distribution history

- Spec: specs/07-desk-dashboard/spec.md

## 1. Approach
Keep `lib/ration-desk.ts` untouched. Add client-side UI enhancements that read from `/api/desk`:
1. Update `app/page.tsx` to fetch `/api/desk` and render live summary cards (Total Families, Eligible, Under Review, Low Stock Items, Served This Month).
2. Update `app/families/page.tsx` with search input (matching name or masked CNIC) and area/status dropdown filters.
3. Update `app/distribution/page.tsx` to display recent distributions from `desk.getData()` newest first with masked CNICs.

## 2. Files
| File | New or changed | What it does |
|---|---|---|
| `app/page.tsx` | changed | Live dashboard summary cards + quick links |
| `app/families/page.tsx` | changed | Search box + area & status filters for registered families |
| `app/distribution/page.tsx` | changed | Recent ration slips table (newest first, masked CNICs) |

## 3. Data
Uses existing `DeskData` returned by `GET /api/desk`.

## 4. Functions
| Function | Input | Output | Rules |
|---|---|---|---|
| `filterFamilies` (inline in `app/families/page.tsx`) | `families`, `search`, `areaFilter`, `statusFilter` | Filtered `Family[]` | U2 |

## 5. Screens
- Home (`/`): 5 summary cards + low-stock alert + navigation links.
- Families (`/families`): search + area + status filter bar above the family table.
- Distribution (`/distribution`): recent slips table below current stock.

## 6. Test plan
| Test name | Checks criterion | Test file |
|---|---|---|
| `U1-a` / `U2-a` / `U3-a` | Verified by `npm run build` + manual browser check | — |

## 7. Risks
- Ensure `app/page.tsx` handles loading and unauthenticated states cleanly.
