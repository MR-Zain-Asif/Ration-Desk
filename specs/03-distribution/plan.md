# Plan: Distribute monthly ration and issue slip numbers

- Spec: specs/03-distribution/spec.md

> A plan says HOW. Do not add new rules here. If a rule is missing, add it to the spec first.

## 1. Approach
Implement `distribute(cnic, date)` inside `lib/ration-desk.ts` following the 5-step validation order (date format `YYYY-MM-DD`, registered CNIC, `status === "eligible"`, no prior distribution record for `cnic` with matching `date.slice(0, 7)`, and `stock[item] >= pkg[item]` for all 5 items). Only when all 5 checks pass do we deduct `pkg` from `stock`, increment `lastSlip`, format `SLIP-XXXX` with 4-digit zero padding, append the distribution record, and return `{ ok: true, slip, package }`. Build `app/distribution/page.tsx` with CNIC input, date input defaulting to today, slip card on success, plain-language refusal alert, live stock summary, low-stock warning banner, and `localStorage` persistence.

## 2. Files
| File | New or changed | What it does |
|---|---|---|
| `lib/ration-desk.ts` | changed | Implements `distribute(cnic, date)`, slip formatting `SLIP-0001`, stock deduction, and `distributions` / `lastSlip` persistence in `DeskData` |
| `tests/03-distribution.test.ts` | new | Vitest unit tests covering all acceptance criteria `R16-a` through `R21-b` |
| `app/distribution/page.tsx` | new | Distribution day screen with CNIC & date form, ration slip card, refusal banner, and live stock / low-stock display |

## 3. Data
Each approved distribution appends one record to `distributions` and increments `lastSlip` inside `DeskData`:
```json
{
  "families": [
    {
      "name": "Rashid Ali",
      "cnic": "42101-3000001-1",
      "phone": "03001234567",
      "area": "Orangi",
      "members": 4,
      "income": 20000,
      "status": "eligible"
    }
  ],
  "stock": { "flour": 90, "rice": 45, "sugar": 18, "oil": 18, "daal": 18 },
  "distributions": [
    {
      "slip": "SLIP-0001",
      "cnic": "42101-3000001-1",
      "date": "2026-12-14",
      "package": { "flour": 10, "rice": 5, "sugar": 2, "oil": 2, "daal": 2 }
    }
  ],
  "lastSlip": 1
}
```

## 4. Functions
| Function | Input | Output | Rules |
|---|---|---|---|
| `desk.distribute(cnic, date)` | `cnic: string`, `date: string` (`"YYYY-MM-DD"`) | `{ ok: true, slip: string, package: Record<Item, number> }` or `{ ok: false, error: string }` | R16, R17, R18, R19, R20, R21 |
| `formatSlip(num)` (internal helper) | `num: number` | `"SLIP-" + String(num).padStart(4, "0")` | R21 |
| `isValidIsoDate(date)` (internal helper) | `date: string` | `boolean` checking strict `YYYY-MM-DD` calendar validity | R18 |

## 5. Screens
- **Distribution screen (`app/distribution/page.tsx`)**:
  - **Form**: CNIC input box, Date picker (`<input type="date">` defaulting to today's local `YYYY-MM-DD`), and **Give ration** button.
  - **Ration slip card (on success)**: Shows Slip Number (`SLIP-0001`), Head of Family Name, Masked CNIC (`maskCnic`), Area, Date, Package Size (`Small` for 1–4 members, `Large` for 5+ members), and all 5 delivered amounts with units.
  - **Refusal banner (on failure)**: Displays clear reason in simple words (not registered, under review / not eligible, already received this month, or not enough stock).
  - **Live stock & low-stock panel**: Shows updated stock for all 5 items and the low-stock warning banner immediately after every distribution, saved to `localStorage`.

## 6. Test plan
| Test name | Checks criterion | Test file |
|---|---|---|
| `R16-a: family with review status is refused and changes nothing` | R16-a | `tests/03-distribution.test.ts` |
| `R16-b: family with not_eligible status is refused and changes nothing` | R16-b | `tests/03-distribution.test.ts` |
| `R17-a: unregistered CNIC is refused and changes nothing` | R17-a | `tests/03-distribution.test.ts` |
| `R18-a: second ration in the same calendar month is refused` | R18-a | `tests/03-distribution.test.ts` |
| `R18-b: ration on 2026-12-31 followed by 2027-01-01 is accepted` | R18-b | `tests/03-distribution.test.ts` |
| `R19-a: eligible family of 4 members receives Small package (10, 5, 2, 2, 2)` | R19-a | `tests/03-distribution.test.ts` |
| `R19-b: eligible family of 5 members receives Large package (20, 10, 4, 4, 4)` | R19-b | `tests/03-distribution.test.ts` |
| `R19-c: distribution is refused when any single item is 1 unit short and leaves all stock unchanged` | R19-c | `tests/03-distribution.test.ts` |
| `R19-d: distribution succeeds when stock equals the exact package and reduces stock to 0` | R19-d | `tests/03-distribution.test.ts` |
| `R20-a: giving ration deducts the exact package quantities from all 5 stock items` | R20-a | `tests/03-distribution.test.ts` |
| `R21-a: approved rations receive sequential slip numbers SLIP-0001 and SLIP-0002` | R21-a | `tests/03-distribution.test.ts` |
| `R21-b: refused distribution attempts do not increment or skip slip numbers` | R21-b | `tests/03-distribution.test.ts` |

## 7. Risks
- **Partial stock mutation on failure**: Never deduct item-by-item inside the validation loop; verify `ITEMS.every(item => stock[item] >= pkg[item])` completely before mutating any stock balance or `lastSlip`.
- **Timezone shift on default today date**: Using `new Date().toISOString().slice(0, 10)` in UTC can show yesterday's date early in the morning in Karachi (`UTC+5`). Format local year, month, and day in the browser helper instead.
- **Restoring `distributions` and `lastSlip` from `saved`**: Ensure `createRationDesk(saved)` restores `distributions` and `lastSlip` so monthly duplicate checks and sequential slip numbers continue seamlessly after browser refresh.
