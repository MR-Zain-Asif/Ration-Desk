# Plan: Store desk data in a shared cloud database

- Spec: specs/05-database/spec.md

> A plan says HOW. Do not add new rules here. If a rule is missing, add it to the spec first.

## 1. Approach
Use **Supabase Postgres** (Free tier, Singapore region close to Pakistan) as the relational database while keeping `lib/ration-desk.ts` 100% pure and untouched by database imports. Commit the relational SQL schema in `db/schema.sql` with 4 normalized tables (`families`, `stock`, `distributions`, `desk_meta`). Create a server-only data access module `lib/db.ts` using `@supabase/supabase-js` that instantiates the Supabase admin client **lazily inside functions** (never at module top level, so `npm run build` on GitHub Actions succeeds without env vars). Expose Next.js App Router API routes (`app/api/desk/route.ts`, `app/api/families/route.ts`, `app/api/stock/route.ts`, `app/api/distribute/route.ts`) that load current rows, run `createRationDesk(saved)` to validate and compute state transitions via `lib/ration-desk.ts`, persist changed rows to Supabase, and return results to `"use client"` pages.

## 2. Files
| File | New or changed | What it does |
|---|---|---|
| `db/schema.sql` | new | Postgres DDL creating `families`, `stock`, `distributions`, and `desk_meta` tables plus initial 0-stock seed rows |
| `lib/db.ts` | new | Server-only Supabase client factory (lazy inside functions) + pure row-to-`DeskData` mappers and CRUD persistence |
| `tests/05-database.test.ts` | new | Vitest tests verifying relational row mapping, registration order, atomic refusal behavior, and lazy connection safety |
| `app/api/desk/route.ts` | new | `GET` route returning current `DeskData` hydrated from Supabase tables |
| `app/api/families/route.ts` | new | `POST` route running `registerFamily` via `lib/ration-desk.ts` and inserting valid `families` rows |
| `app/api/stock/route.ts` | new | `POST` route running `addStock` via `lib/ration-desk.ts` and updating `stock` rows |
| `app/api/distribute/route.ts` | new | `POST` route running `distribute` via `lib/ration-desk.ts` and updating `stock`, `desk_meta`, and `distributions` |
| `app/families/page.tsx` | changed | Reads/writes via `/api/desk` and `/api/families` instead of `localStorage` |
| `app/stock/page.tsx` | changed | Reads/writes via `/api/desk` and `/api/stock` instead of `localStorage` |
| `app/distribution/page.tsx` | changed | Reads/writes via `/api/desk` and `/api/distribute` instead of `localStorage` |
| `app/report/page.tsx` | changed | Loads shared desk data from `/api/desk` instead of `localStorage` |
| `.env.example` | changed | Documents `NEXT_PUBLIC_SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` placeholders (no real secrets) |
| `package.json` | changed | Adds `@supabase/supabase-js` dependency |

## 3. Data
Relational Postgres tables in `db/schema.sql` (run in the Supabase SQL Editor):
```sql
CREATE TABLE IF NOT EXISTS families (
  id BIGSERIAL PRIMARY KEY,
  cnic TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  phone TEXT NOT NULL,
  area TEXT NOT NULL,
  members INTEGER NOT NULL CHECK (members BETWEEN 1 AND 20),
  income INTEGER NOT NULL CHECK (income >= 0),
  status TEXT NOT NULL CHECK (status IN ('eligible', 'review', 'not_eligible')),
  approved_by TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS stock (
  item TEXT PRIMARY KEY CHECK (item IN ('flour', 'rice', 'sugar', 'oil', 'daal')),
  quantity INTEGER NOT NULL DEFAULT 0 CHECK (quantity >= 0)
);

INSERT INTO stock (item, quantity) VALUES
  ('flour', 0), ('rice', 0), ('sugar', 0), ('oil', 0), ('daal', 0)
ON CONFLICT (item) DO NOTHING;

CREATE TABLE IF NOT EXISTS distributions (
  id BIGSERIAL PRIMARY KEY,
  slip TEXT UNIQUE NOT NULL,
  cnic TEXT NOT NULL REFERENCES families(cnic),
  distributed_on DATE NOT NULL,
  flour INTEGER NOT NULL,
  rice INTEGER NOT NULL,
  sugar INTEGER NOT NULL,
  oil INTEGER NOT NULL,
  daal INTEGER NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS desk_meta (
  key TEXT PRIMARY KEY,
  last_slip_number INTEGER NOT NULL DEFAULT 0 CHECK (last_slip_number >= 0)
);

INSERT INTO desk_meta (key, last_slip_number) VALUES ('default', 0)
ON CONFLICT (key) DO NOTHING;
```

## 4. Functions
| Function | Input | Output | Rules |
|---|---|---|---|
| `getSupabaseAdmin()` (in `lib/db.ts`) | None (reads `process.env` inside function call) | Supabase server client | D5 |
| `rowsToDeskData(rows)` (in `lib/db.ts`) | `{ families, stock, distributions, lastSlip }` rows | `DeskData` ready for `createRationDesk(saved)` | D1, D2 |
| `loadDeskFromDb()` (in `lib/db.ts`) | None | `{ desk: RationDesk, data: DeskData }` hydrated ordered by `families.id ASC` | D1, D3 |
| `registerFamilyInDb(input)` (in `lib/db.ts`) | `FamilyInput` | `Result<{ status: Status }>` (inserts into `families` only when `ok: true`) | D2, D4 |
| `addStockInDb(item, quantity)` (in `lib/db.ts`) | `item: string, quantity: number` | `Result` (updates `stock` table only when `ok: true`) | D2, D4 |
| `distributeInDb(cnic, date)` (in `lib/db.ts`) | `cnic: string, date: string` | `Result<{ slip, package }>` (updates `stock`, `desk_meta`, `distributions` only when `ok: true`) | D2, D4 |

## 5. Screens
- All 4 screens (`/families`, `/stock`, `/distribution`, `/report`) keep the exact same volunteer UI from Features 1 to 4, plus a brief loading/submitting state while awaiting `/api/...` responses so double-clicks cannot submit duplicates.
- Opening the live Vercel link on two separate laptops or browsers (or after clearing browser storage) displays the exact same families, stock, low-stock warnings, slips, and monthly reports.

## 6. Test plan
| Test name | Checks criterion | Test file |
|---|---|---|
| `D1-a: rowsToDeskData maps structured family, stock, distribution, and slip rows preserving registration order` | D1-a | `tests/05-database.test.ts` |
| `D2-a: createRationDesk rules R1-R26 run identically on hydrated database rows with no network call` | D2-a | `tests/05-database.test.ts` |
| `D3-a: two independent desk instances hydrated from the same persisted table rows produce identical reports and stock` | D3-a | `tests/05-database.test.ts` |
| `D4-a: refused registration, stock addition, or distribution triggers zero database writes` | D4-a | `tests/05-database.test.ts` |
| `D5-a: importing lib/db without SUPABASE env vars does not throw at module load time` | D5-a | `tests/05-database.test.ts` |

## 7. Risks
- **GitHub Actions build failure when env vars are missing**: GitHub's `Tests` workflow runs `npm test` and `npm run build` without `.env.local`. Calling `createClient(...)` at the top of `lib/db.ts` would crash `next build`. Always create the client inside `getSupabaseAdmin()` at request time.
- **Accidental client bundle leak**: Never prefix `SUPABASE_SERVICE_ROLE_KEY` with `NEXT_PUBLIC_` and never import `lib/db.ts` in any file marked `"use client"`.
- **Row Level Security (RLS) on Supabase**: Enable RLS on all 4 tables in `db/schema.sql` so anonymous browser clients cannot query or mutate raw CNICs directly; only server routes using `SUPABASE_SERVICE_ROLE_KEY` access the tables.
