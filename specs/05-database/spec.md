# Spec: Store desk data in a shared cloud database

- Feature: 05 Database (Optional Level 2)
- Status: Checked

> A spec says WHAT and WHY. Do not write code, file names or libraries here.

## 1. Goal
Browser storage keeps families, stock, and ration slips trapped on one laptop, so two volunteers sitting at two laptops cannot share the same register and clearing browser history wipes everything. This feature stores all desk records in a shared online relational database so every volunteer device sees the exact same live data while all business rules continue working identically.

## 2. User stories
- As a desk volunteer, I want registered families, stock balances, and ration slips saved in a shared online database, so that a second volunteer on another laptop immediately sees the same records.
- As a desk volunteer, I want my desk data to survive clearing browser cache or opening an incognito window, so that monthly welfare records are never lost accidentally.
- As a project lead, I want all business rules to remain independent of the database connection, so that every automated rule test runs fast and reliably without needing live credentials.

## 3. Rules
- D1: Families, stock balances for the 5 items, ration distributions, and the last slip number must be stored in separate structured database tables (never dumped into one big combined text field), preserving family registration order.
- D2: Every business rule from Features 1 to 4 (R1 to R26) stays unchanged in the pure rules layer and works without requiring a database connection during rule tests.
- D3: Opening the app on two different devices or after clearing browser data displays the exact same registered families, stock quantities, low-stock warnings, ration slips, and monthly report numbers.
- D4: Invalid or refused requests change no rows in any database table, and a valid ration distribution updates stock, the last slip number, and the distribution history consistently together.
- D5: Database connection secrets stay strictly on the server (never sent to the browser and never uploaded to public source control), and automated test and build checks succeed even when database environment settings are absent.

## 4. Acceptance criteria
- D1-a: Given families `Rashid Ali` (`42101-1111111-1`) and `Sana Bibi` (`42101-2222222-1`) registered in order, stock `flour: 90, rice: 45, sugar: 18, oil: 18, daal: 18`, distribution `SLIP-0001` on `2026-12-14`, and last slip count `1`, when those structured table rows are loaded into a desk, then family lookup, stock balances, low-stock warnings, and the `2026-12` monthly report return the exact same state and registration order.
- D2-a: Given no database credentials are configured in the test environment, when all automated rule tests for R1 through R26 run, then every test passes without attempting any network connection.
- D3-a: Given volunteer A registers `Rashid Ali` (`42101-1111111-1`, 4 members, income `20000`, `Orangi`), adds `100` of each stock item, and distributes `SLIP-0001` on device 1, when volunteer B opens the app in a fresh private window on device 2, then device 2 shows `Rashid Ali` (masked `42101-*******-1`), remaining stock `90, 95, 98, 98, 98`, and `1` family served in the `2026-12` report.
- D4-a: Given database tables hold `10` kg of `flour` and `lastSlip` is `1`, when a family of `5` (requiring `20` kg `flour`) requests ration and is refused under R19, then the database tables still hold `10` kg of `flour`, `lastSlip` remains `1`, and no new distribution row is stored.
- D5-a: Given a clean continuous-integration build environment with no secret database variables set, when the production build runs, then the build completes with zero errors because database connections are created only when a server request actually runs.

## 5. Edge cases
- Freshly created empty database where stock rows have not yet been touched: all 5 stock items initialize cleanly at `0` (`flour: 0, rice: 0, sugar: 0, oil: 0, daal: 0`) and `lastSlip` starts at `0`.
- First request after the free cloud database has been idle: the page shows a clean loading state while waiting for the server response and disables duplicate button clicks so a volunteer does not submit the same registration or ration twice.
- Two families registered seconds apart: explicit registration timestamps / sequential row IDs preserve exact registration order for the `notServed` report list (R25).

## 6. Not included
- Offline mode or automatic background sync when internet is disconnected
- User accounts, passwords, or role permissions (covered in Optional Level 3)
- Editing or deleting historical distribution rows

## 7. Questions and client answers
| Question | Client's answer |
|---|---|
| Can we store the entire desk snapshot as one JSON text column in a single table? | No. Use proper separate relational tables for families, stock, distributions, and the slip counter, and commit the SQL schema in the repository. |
| Should business rules move into SQL queries? | No. Keep every business rule inside the pure rules contract so all existing and hidden tests continue to pass without a database. |
| What happens on GitHub automated checks where secret database keys do not exist? | Never connect at file load time. Connect inside server functions only so builds and unit tests pass without database secrets. |

## 8. Change log
- v1 (2026-12-12): first version (cloud Postgres database via Supabase)
