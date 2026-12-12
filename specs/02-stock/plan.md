# Plan: Manage ration stock and low-stock warnings

- Spec: specs/02-stock/spec.md

> A plan says HOW. Do not add new rules here. If a rule is missing, add it to the spec first.

## 1. Approach
Export package constants (`SMALL_PACKAGE`, `LARGE_PACKAGE`, `LOW_STOCK_THRESHOLDS`, and `ITEM_UNITS`) or keep pure stock rules inside `lib/ration-desk.ts`, implementing `addStock`, `getStock`, and `getLowStockItems` on each desk instance while persisting `stock` inside `getData()` / `createRationDesk(saved)`. Build `/stock` in `app/stock/page.tsx` using the shared `localStorage` helper and `Nav` component so volunteers can add stock, inspect current quantities with `kg` / `litres` units, see the Small and Large package reference table, and view a live low-stock warning banner.

## 2. Files
| File | New or changed | What it does |
|---|---|---|
| `lib/ration-desk.ts` | changed | Implements `addStock`, `getStock`, `getLowStockItems`, package constants, and `stock` persistence in `DeskData` |
| `tests/02-stock.test.ts` | new | Vitest unit tests covering all acceptance criteria `R11-a` through `R15-a` |
| `app/stock/page.tsx` | new | Stock addition form, current stock table with units, low-stock warning banner, and Small/Large package chart |

## 3. Data
Stock is stored inside each desk's `DeskData` object and initialized to zero for all 5 items:
```json
{
  "families": [],
  "stock": {
    "flour": 100,
    "rice": 50,
    "sugar": 20,
    "oil": 15,
    "daal": 20
  },
  "distributions": [],
  "lastSlip": 0
}
```
Low-stock threshold constants (5 Large packages):
- `flour`: `< 100` (kg)
- `rice`: `< 50` (kg)
- `sugar`: `< 20` (kg)
- `oil`: `< 20` (litres)
- `daal`: `< 20` (kg)

## 4. Functions
| Function | Input | Output | Rules |
|---|---|---|---|
| `desk.getStock()` | None | Copy of `Record<Item, number>` for all 5 items | R11, R15 |
| `desk.addStock(item, quantity)` | `item: string`, `quantity: number` | `{ ok: true }` or `{ ok: false, error }` | R11, R12, R15 |
| `desk.getLowStockItems()` | None | `Item[]` in canonical `ITEMS` order for items strictly below 5 Large packages | R13, R14 |

## 5. Screens
- **Stock screen (`app/stock/page.tsx`)**:
  - **Low-stock warning banner**: Prominently warns and lists every item returned by `desk.getLowStockItems()` (hidden when the returned array is empty).
  - **Add stock form**: Item `<select>` (the 5 items), Quantity number input, and **Add stock** button, displaying clear confirmation or error text.
  - **Current stock table**: Lists all 5 items (`flour`, `rice`, `sugar`, `oil`, `daal`), their current amounts, and their units (`kg` for flour/rice/sugar/daal, `litres` for oil).
  - **Packages reference card**: Displays Small (1–4 members: 10 kg flour, 5 kg rice, 2 kg sugar, 2 L oil, 2 kg daal) and Large (5+ members: 20 kg flour, 10 kg rice, 4 kg sugar, 4 L oil, 4 kg daal) for the volunteer.

## 6. Test plan
| Test name | Checks criterion | Test file |
|---|---|---|
| `R11-a: stock starts at 0 for all 5 items on a new desk` | R11-a | `tests/02-stock.test.ts` |
| `R12-a: adding valid whole-number stock increases only that item cumulatively` | R12-a | `tests/02-stock.test.ts` |
| `R12-b: adding quantity 1 (at lower limit) is accepted` | R12-b | `tests/02-stock.test.ts` |
| `R12-c: adding quantity 0 (below lower limit) is refused and changes nothing` | R12-c | `tests/02-stock.test.ts` |
| `R12-d: adding decimal quantity 2.5 is refused and changes nothing` | R12-d | `tests/02-stock.test.ts` |
| `R12-e: adding stock for an unknown item is refused and changes nothing` | R12-e | `tests/02-stock.test.ts` |
| `R13-a: Small and Large package constants match the client brief amounts` | R13-a | `tests/02-stock.test.ts` |
| `R14-a: all 5 items are reported low when stock is 0` | R14-a | `tests/02-stock.test.ts` |
| `R14-b: items 1 unit below the 5-Large-package level are reported low` | R14-b | `tests/02-stock.test.ts` |
| `R14-c: items exactly at the 5-Large-package level (100, 50, 20, 20, 20) are not low` | R14-c | `tests/02-stock.test.ts` |
| `R14-d: only the specific items below threshold appear in getLowStockItems` | R14-d | `tests/02-stock.test.ts` |
| `R15-a: negative quantities (-5, -1) are refused so stock never drops or goes below 0` | R15-a | `tests/02-stock.test.ts` |

## 7. Risks
- **Off-by-one error at the low-stock boundary**: Using `<=` instead of `<` would falsely warn at `100, 50, 20, 20, 20`. Tests `R14-b` and `R14-c` check both `threshold - 1` and `threshold` explicitly.
- **External mutation of `getStock()` return value**: Always return `{ ...stock }` so modifying the returned object cannot alter internal desk stock.
- **Empty number input in browser form**: Parsing `""` with `Number("")` yields `0` and `parseInt("")` yields `NaN`; use `Number.isInteger(quantity) && quantity > 0` inside `addStock` to reject both `0` and `NaN`.
