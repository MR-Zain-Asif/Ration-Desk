# Spec: Manage ration stock and low-stock warnings

- Feature: 02 Stock
- Status: Checked

> A spec says WHAT and WHY. Do not write code, file names or libraries here.

## 1. Goal
At the welfare desk, ration stock previously ran out on distribution day without warning because arrivals and balances were tracked loosely on paper. This feature lets volunteers record incoming stock for the five ration items, see exact balances with units alongside the Small and Large package charts, and get an automatic warning whenever any item runs low.

## 2. User stories
- As a desk volunteer, I want to add arriving quantities of flour, rice, sugar, oil, and daal, so that the desk always knows how much stock is on hand.
- As a desk volunteer, I want invalid item names or invalid quantities to be refused without changing any stock, so that mistakes never corrupt the inventory.
- As a desk volunteer, I want a clear warning naming every item that has fallen below five Large packages, so that we can restock before running out.

## 3. Rules
- R11: The desk tracks exactly 5 items: flour (kg), rice (kg), sugar (kg), oil (litres), and daal (kg), and all 5 start at 0 on a new desk.
- R12: Volunteers can add stock to any of the 5 items, and the added quantity must be a whole number strictly greater than 0 (1 or more); unknown items, 0, negative numbers, or decimal quantities are refused and leave all stock unchanged.
- R13: Ration package amounts are fixed by family size:
  - Small package (1 to 4 members): flour 10 kg, rice 5 kg, sugar 2 kg, oil 2 litres, daal 2 kg
  - Large package (5 or more members): flour 20 kg, rice 10 kg, sugar 4 kg, oil 4 litres, daal 4 kg
- R14: An item is running low whenever its current stock is strictly less than 5 Large packages (flour below 100 kg, rice below 50 kg, sugar below 20 kg, oil below 20 litres, or daal below 20 kg); at or above those exact thresholds, the item is not low.
- R15: No item's stock can ever go below 0.

## 4. Acceptance criteria
- R11-a: Given a brand-new desk, when we check the current stock, then flour is `0`, rice is `0`, sugar is `0`, oil is `0`, and daal is `0`.
- R12-a: Given a new desk, when a volunteer adds `50` kg of `rice` and then adds `25` kg of `rice`, then both additions succeed, `rice` becomes `75`, and the other 4 items remain `0`.
- R12-b: Given a new desk, when a volunteer adds `1` litre of `oil` (at the minimum valid quantity limit of 1), then it succeeds and `oil` becomes `1`.
- R12-c: Given a desk with `50` kg of `rice`, when a volunteer tries to add `0` kg of `rice` (just below the minimum limit of 1), then it is refused with a clear error and `rice` stays `50`.
- R12-d: Given a desk with `50` kg of `rice`, when a volunteer tries to add `2.5` kg of `rice` (not a whole number), then it is refused and `rice` stays `50`.
- R12-e: Given a desk with `50` kg of `rice`, when a volunteer tries to add `10` units of an unknown item `tea`, then it is refused and all 5 stock items remain unchanged.
- R13-a: Given the volunteer views the stock screen, when checking the reference package table, then Small shows `10, 5, 2, 2, 2` for 1 to 4 members and Large shows `20, 10, 4, 4, 4` for 5 or more members across flour, rice, sugar, oil, and daal.
- R14-a: Given a brand-new desk where all 5 items are at `0`, when we check low-stock items, then all 5 items (`flour`, `rice`, `sugar`, `oil`, `daal`) are listed as running low.
- R14-b: Given stock is set to `flour: 99`, `rice: 49`, `sugar: 19`, `oil: 19`, and `daal: 19` (each 1 unit just below the low-stock limit of 5 Large packages), when we check low-stock items, then all 5 items are listed as running low.
- R14-c: Given stock reaches `flour: 100`, `rice: 50`, `sugar: 20`, `oil: 20`, and `daal: 20` (exactly at the 5-Large-package level), when we check low-stock items, then the low-stock list is empty and the warning hides.
- R14-d: Given `flour: 120`, `rice: 50`, `sugar: 20`, `oil: 15`, and `daal: 20`, when we check low-stock items, then only `oil` is listed as running low.
- R15-a: Given a desk with `20` kg of `sugar` and `0` kg of `daal`, when a volunteer tries to add `-5` kg of `sugar` or `-1` kg of `daal`, then both attempts are refused and no stock item drops or goes below `0`.

## 5. Edge cases
- Adding stock multiple times for the same item accumulates the total rather than overwriting the previous balance.
- Item name in capital letters or with trailing spaces (such as `"Rice"` or `"rice "`): refused because item must match one of the five lowercase item identifiers (`flour`, `rice`, `sugar`, `oil`, `daal`).
- Restocking an item from `99` kg of flour up to `100` kg immediately removes `flour` from the low-stock warning while keeping any still-low items visible.
- `NaN` or `Infinity` passed as quantity (for example from an empty number box): refused cleanly without modifying stock.

## 6. Not included
- Manual stock subtraction or wastage adjustments (stock only decreases when giving ration on distribution day)
- Adding custom sixth items beyond flour, rice, sugar, oil, and daal
- Supplier names, purchase prices, or expiry dates

## 7. Questions and client answers
| Question | Client's answer |
|---|---|
| When exactly is an item considered "running low"? | When there is less than 5 Large packages left of that item: below 100 kg flour, below 50 kg rice, below 20 kg sugar, below 20 litres oil, or below 20 kg daal. |
| What if an item is at that exact number (for example, 100 kg flour or 50 kg rice)? | At that exact number we still have 5 full Large packages, so it is NOT running low. Only strictly below that number shows the warning. |
| Can a volunteer add 0, a negative number to fix a mistake, or half a kilogram like 2.5? | No. Quantities must be positive whole numbers (1 or more). Refused additions must leave existing stock completely untouched. |

## 8. Change log
- v1 (2026-12-12): first version
