# Plan: Register families and check eligibility

- Spec: specs/01-families/spec.md

> A plan says HOW. Do not add new rules here. If a rule is missing, add it to the spec first.

## 1. Approach
Implement `maskCnic` and the family registration rules (`registerFamily`, `getFamily`, `getData`, and `createRationDesk` state initialization/restoration) as pure TypeScript functions inside `lib/ration-desk.ts` with no global variables. Build a client-side persistence helper in `lib/storage.ts` that reads and writes `desk.getData()` under a single `localStorage` key inside `useEffect` to prevent Next.js hydration mismatches. Create a shared navigation bar component and the `/families` screen (linked from the home page) so volunteers can register families, see status/error feedback, and browse the masked family list across refreshes.

## 2. Files
| File | New or changed | What it does |
|---|---|---|
| `lib/ration-desk.ts` | changed | Implements `maskCnic`, `createRationDesk`, `registerFamily`, `getFamily`, and `getData` for family records |
| `tests/01-families.test.ts` | new | Vitest unit tests covering all acceptance criteria `R1-a` through `R10-a` |
| `lib/storage.ts` | new | Browser `localStorage` load/save helper wrapping `DeskData` safely on the client |
| `app/components/Nav.tsx` | new | Small shared navigation menu linking Home, Families, Stock, Distribution, and Report |
| `app/families/page.tsx` | new | Families registration form, status/error banner, and registered families table with masked CNICs |
| `app/page.tsx` | changed | Home page overview with navigation links to the desk screens |

## 3. Data
`DeskData` inside `lib/ration-desk.ts` stores an isolated snapshot per desk instance (cloned on read/write so callers cannot mutate internal state):
```json
{
  "families": [
    {
      "name": "Rashid Ali",
      "cnic": "42101-1234567-1",
      "phone": "03001234567",
      "area": "Orangi",
      "members": 4,
      "income": 20000,
      "status": "eligible"
    }
  ],
  "stock": { "flour": 0, "rice": 0, "sugar": 0, "oil": 0, "daal": 0 },
  "distributions": [],
  "lastSlip": 0
}
```

## 4. Functions
| Function | Input | Output | Rules |
|---|---|---|---|
| `maskCnic(cnic)` | `cnic: string` | Masked string `"42101-*******-1"` | R9 |
| `createRationDesk(saved?)` | Optional `DeskData` snapshot | Isolated `RationDesk` instance initialized empty or restored from `saved` | R7, R10 |
| `desk.registerFamily(input)` | `FamilyInput` (`name`, `cnic`, `phone`, `area`, `members`, `income`) | `{ ok: true, status }` or `{ ok: false, error }` | R1, R2, R3, R4, R5, R6, R7, R8, R10 |
| `desk.getFamily(cnic)` | `cnic: string` | Copy of stored `Family` or `undefined` | R7, R8, R10 |
| `desk.getData()` | None | Deep copy of current `DeskData` ready for `localStorage` | R7, R10 |

## 5. Screens
- **Shared menu (`Nav.tsx`)**: Appears at the top of every page with links to `/`, `/families`, `/stock`, `/distribution`, and `/report`.
- **Families screen (`app/families/page.tsx`)**:
  - Registration form with inputs for Head of Family Name, CNIC (`42101-1234567-1`), Phone (`03001234567`), Area `<select>` dropdown (`AREAS`), Family Members, Monthly Income (Rs), and a **Register** button.
  - Result alert showing either the assigned status (`eligible`, `review`, or `not eligible`) on success, or the plain-language validation error on refusal.
  - Registered Families table showing Name, Masked CNIC (via `maskCnic`), Area, Members, and Status for every saved family, persisted in `localStorage` across browser refreshes.

## 6. Test plan
| Test name | Checks criterion | Test file |
|---|---|---|
| `R1-a: empty head of family name is refused` | R1-a | `tests/01-families.test.ts` |
| `R1-b: whitespace-only head of family name is refused` | R1-b | `tests/01-families.test.ts` |
| `R2-a: valid CNIC format is accepted and saved` | R2-a | `tests/01-families.test.ts` |
| `R2-b: CNIC without dashes, wrong digit count, or spaces is refused` | R2-b | `tests/01-families.test.ts` |
| `R3-a: a phone with 10 digits is refused` | R3-a | `tests/01-families.test.ts` |
| `R3-b: a phone with 12 digits or not starting with 03 is refused` | R3-b | `tests/01-families.test.ts` |
| `R4-a: an area outside the 5 allowed areas is refused` | R4-a | `tests/01-families.test.ts` |
| `R5-a: 0 family members (below lower limit) is refused` | R5-a | `tests/01-families.test.ts` |
| `R5-b: 1 family member (at lower limit) is accepted` | R5-b | `tests/01-families.test.ts` |
| `R5-c: 20 family members (at upper limit) is accepted` | R5-c | `tests/01-families.test.ts` |
| `R5-d: 21 family members (above upper limit) and 2.5 members are refused` | R5-d | `tests/01-families.test.ts` |
| `R6-a: monthly income of 0 rupees is accepted` | R6-a | `tests/01-families.test.ts` |
| `R6-b: negative income (-1) and decimal income (20000.5) are refused` | R6-b | `tests/01-families.test.ts` |
| `R7-a: registering the same CNIC twice is refused and keeps original family` | R7-a | `tests/01-families.test.ts` |
| `R8-a: income of 8,000 per person (40,000 / 5) is eligible` | R8-a | `tests/01-families.test.ts` |
| `R8-b: income of 8,000.33 per person (24,001 / 3) is review` | R8-b | `tests/01-families.test.ts` |
| `R8-c: income of 12,000 per person (48,000 / 4) is review` | R8-c | `tests/01-families.test.ts` |
| `R8-d: income of 12,000.33 per person (36,001 / 3) is not_eligible` | R8-d | `tests/01-families.test.ts` |
| `R9-a: maskCnic hides the middle 7 digits of a CNIC` | R9-a | `tests/01-families.test.ts` |
| `R10-a: failed registration returns a clear error and changes no existing data` | R10-a | `tests/01-families.test.ts` |

## 7. Risks
- **Floating-point or integer rounding on income per person**: Dividing `24001 / 3` must not be rounded with `Math.round` or `Math.floor` before comparing against `8000` and `12000`. Using exact division (or cross-multiplication `income <= 8000 * members` and `income <= 12000 * members`) eliminates floating-point drift completely.
- **Hydration mismatch with `localStorage`**: Reading `localStorage` during initial render breaks Next.js SSR. Always load saved `DeskData` inside `useEffect` after mount.
- **Shared mutable objects**: Returning internal objects directly from `getFamily` or `getData` could allow callers to mutate desk state; always clone objects on input/output.
