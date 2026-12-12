# Tasks: Store desk data in a shared cloud database

- Plan: specs/05-database/plan.md

> Each task takes 30 minutes or less. Write tests before code. Tick [x] only when the check passes.

- [x] 1 (D1, D2, D3, D4, D5): Write failing unit tests `D1-a` through `D5-a` in `tests/05-database.test.ts` covering row mapping, order preservation, zero-write refusals, and lazy env loading | Files: `tests/05-database.test.ts` | Done when: `npm test` runs `tests/05-database.test.ts` and the new database tests fail
- [x] 2 (D1, D5): Write normalized Postgres schema `db/schema.sql` (with RLS enabled on `families`, `stock`, `distributions`, `desk_meta`), update `.env.example`, and install `@supabase/supabase-js` | Files: `db/schema.sql`, `.env.example`, `package.json`, `package-lock.json` | Done when: `db/schema.sql` runs cleanly in the Supabase SQL Editor creating all 4 tables
- [x] 3 (D1, D2, D4, D5): Implement lazy `getSupabaseAdmin()`, `rowsToDeskData()`, and server repository functions in `lib/db.ts` keeping `lib/ration-desk.ts` untouched | Files: `lib/db.ts` | Done when: all tests in `tests/05-database.test.ts` and all `01`–`04` feature tests pass without env vars
- [x] 4 (D3, D4, D5): Build server API routes (`/api/desk`, `/api/families`, `/api/stock`, `/api/distribute`) and connect `/families`, `/stock`, `/distribution`, and `/report` pages to `/api/...` | Files: `app/api/desk/route.ts`, `app/api/families/route.ts`, `app/api/stock/route.ts`, `app/api/distribute/route.ts`, `app/families/page.tsx`, `app/stock/page.tsx`, `app/distribution/page.tsx`, `app/report/page.tsx` | Done when: data persists across cleared browser storage and two separate browsers/devices show the exact same live data
- [x] Last: run `npm test` and `npm run build` (including with env vars unset, matching GitHub CI), set the spec status to Done | Done when: both are green
