# Tasks: Sign in with roles and supervisor approvals

- Plan: specs/06-login/plan.md

> Each task takes 30 minutes or less. Write tests before code. Tick [x] only when the check passes.

- [x] 1 (A1, A2, A3, A4, A5, A6, A7): Write failing unit tests `A1-a` through `A7-a` in `tests/06-login.test.ts` for `canApprove`, `getUserRole`, `approveFamily`, and server 401/403 authorization guards | Files: `tests/06-login.test.ts` | Done when: `npm test` runs `tests/06-login.test.ts` and the new auth/role tests fail
- [x] 2 (A3, A4, A7): Implement pure `parseSupervisorEmails`, `canApprove`, `getUserRole`, and `authorizeApprovalRequest` helpers in `lib/auth-rules.ts` | Files: `lib/auth-rules.ts` | Done when: tests `A2-a`, `A3-a`, `A4-a`, and `A7-a` pass in `npm test`
- [x] 3 (A5, A6): Implement `approveFamily(cnic, approvedBy)` in `lib/ration-desk.ts` (preserving all existing function signatures) and `approveFamilyInDb` in `lib/db.ts` | Files: `lib/ration-desk.ts`, `lib/db.ts` | Done when: all tests in `tests/06-login.test.ts` and all earlier `01`–`05` test suites pass
- [x] 4 (A1, A2): Install `@supabase/ssr`, update `.env.example` with `NEXT_PUBLIC_SUPABASE_ANON_KEY` and `SUPERVISOR_EMAILS`, and build lazy browser/server auth clients plus `middleware.ts` route protection | Files: `package.json`, `package-lock.json`, `.env.example`, `lib/supabase-auth.ts`, `middleware.ts` | Done when: signed-out visits to `/`, `/families`, `/stock`, `/distribution`, and `/report` redirect to `/login`
- [x] 5 (A1, A3): Build `/login` and `/signup` pages, `/api/auth/me`, and update `Nav.tsx` to display the signed-in user's email/name, role (`supervisor` or `volunteer`), and Sign out button | Files: `app/login/page.tsx`, `app/signup/page.tsx`, `app/api/auth/me/route.ts`, `app/components/Nav.tsx` | Done when: sign-up, sign-in, signed-in header badge, and sign-out work end-to-end in the browser
- [x] 6 (A2, A5, A6, A7): Protect all `/api/...` routes with server session checks, add `POST /api/families/approve` enforcing `supervisor` role on the server, and add the supervisor Approve UI in `app/families/page.tsx` | Files: `app/api/families/approve/route.ts`, `app/api/desk/route.ts`, `app/api/families/route.ts`, `app/api/stock/route.ts`, `app/api/distribute/route.ts`, `app/families/page.tsx` | Done when: a supervisor can approve a `review` family into `eligible`, while a volunteer is refused (`403`) even when calling `/api/families/approve` directly
- [x] Last: run `npm test` and `npm run build` (including with env vars unset), set the spec status to Done | Done when: both are green
