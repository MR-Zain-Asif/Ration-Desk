# AGENTS.md: rules for AI in this project

## 1. About the project
Ration Desk is a web app for a welfare desk in Karachi that distributes free monthly ration packages to eligible low-income families. Volunteers use it to register families, track stock, hand out monthly rations with slip numbers, and download monthly reports, while supervisors review and approve borderline cases.

## 2. Tech and folders
- Next.js (App Router) with TypeScript. Automated tests with Vitest. Optional levels use Supabase (Postgres database and Supabase Auth) on the server only.
- `app/`: Next.js pages, UI forms, navigation, and server API routes only. Never put core business calculations directly inside page components.
- `lib/`: `lib/ration-desk.ts` holds pure business rules and calculations only. Server-only helpers (`lib/db.ts`, `lib/auth.ts`, `lib/auth-rules.ts`) handle Supabase database persistence and role checks in optional levels.
- `tests/`: Automated Vitest test files (`tests/setup.test.ts` plus one test file per feature).
- `specs/`: Feature specification folders (`01-families/` through `06-login/`), each containing `spec.md` (what and why), `plan.md` (how), and `tasks.md` (ordered steps).
- `db/`: SQL schema file (`db/schema.sql`) defining the Supabase Postgres tables for Level 2.

## 3. Commands
- Install: `npm install`
- Run the app: `npm run dev`, then open http://localhost:3000
- Run tests: `npm test`
- Check the build: `npm run build`

## 4. How we work
- Read `AGENTS.md`, `CLIENT-BRIEF.md`, and the current feature's `spec.md`, `plan.md`, and `tasks.md` before writing any test or code.
- Follow spec-driven order strictly: `spec.md` first, then `plan.md` and `tasks.md`, then failing tests (red), and only then feature code (green).
- Do one task from `tasks.md` at a time, then stop and explain how to verify it.
- Never invent extra features the client did not ask for; if a requirement is unclear or conflicts with the code, check `spec.md` first and ask before guessing.

## 5. Code rules
- Keep all business rules pure inside `lib/ration-desk.ts` with no global mutable state so every desk instance owns its own data.
- Write small functions with clear, simple names and strict TypeScript types (never use `any` to silence errors).
- Ask before installing any new npm package or deleting any file.
- Connect to Supabase only inside server functions (never at the top of a file, so builds pass without environment variables) and never import server database files into `"use client"` pages.

## 6. Testing rules
- Write automated tests before feature code and run `npm test` to confirm new tests fail first ("red") before building the implementation.
- Give every acceptance criterion in `spec.md` its own test whose name starts with the exact criterion ID (for example, `"L1-a: ..."`).
- Test normal cases, exact boundary limits (at the limit, just below, and just above), and refusals (proving refused actions change nothing).
- Never delete a test, add `.skip` or `.only`, or alter an expected test result just to force a green test run.

## 7. Git rules
- Never commit or push straight to `main`; create one dedicated branch and pull request for each feature or client change.
- Commit in spec-driven order on every branch: spec first, plan and tasks second, failing tests third, and one clear commit per completed code task.
- Review every changed file before opening or merging a pull request.

## 8. Safety and data
- Use made-up names, CNICs, emails, and phone numbers only; never put real people's personal details in code, tests, commits, or screenshots.
- Never show a full CNIC on screen or in exported reports; always display masked CNICs only.
- Keep all secrets (such as Supabase keys and supervisor email lists) strictly in `.env.local` and Vercel Environment Variables — never commit `.env.local` or secrets to GitHub.
- Enforce authentication and supervisor role checks on the server; hiding a button in the browser is never enough for security.

## 9. A task is done when
- `npm test` passes with all current and previous tests green.
- `npm run build` finishes cleanly with zero TypeScript or Next.js build errors.
- The implementation matches `spec.md` and `plan.md`, and the finished step is ticked `[x]` in `tasks.md`.

## 10. Function names (do not change)
The lead's tests use these. They are written in `lib/ration-desk.ts`.
- Keep every name, input and output in `lib/ration-desk.ts`. Build the insides only.
- `lib/ration-desk.ts` holds the rules only. No React, no localStorage, no database code in it.
- If a change card adds a new input, add it to `lib/ration-desk.ts` and to this list.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
