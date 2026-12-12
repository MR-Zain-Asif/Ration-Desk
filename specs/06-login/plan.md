# Plan: Sign in with roles and supervisor approvals

- Spec: specs/06-login/spec.md

> A plan says HOW. Do not add new rules here. If a rule is missing, add it to the spec first.

## 1. Approach
Integrate **Neon Auth** (`@neon/auth`, managed Better Auth) for email/password authentication alongside **Supabase Postgres** (`lib/db.ts`) for all desk data. Put pure role-checking logic (`parseSupervisorEmails`, `canApprove`, `getUserRole`, `authorizeApprovalRequest`) in `lib/auth-rules.ts` and `approveFamily(cnic, approvedBy)` in `lib/ration-desk.ts` while keeping every existing contract signature unchanged. Expose Neon Auth via a lazy `getNeonAuth()` helper in `lib/neon-auth.ts`, `/api/auth/[...path]/route.ts`, and `lib/neon-auth-client.ts` (`createAuthClient()`), protect pages via `middleware.ts`, and enforce `getSignedInUser()` + `SUPERVISOR_EMAILS` in every `/api/...` route.

## 2. Files
| File | New or changed | What it does |
|---|---|---|
| `lib/auth-rules.ts` | new | Pure `canApprove(email, supervisorsEnv)` and `getUserRole(email, supervisorsEnv)` helpers |
| `lib/ration-desk.ts` | changed | Adds `approveFamily(cnic, approvedBy)` and optional `approvedBy?: string` on `Family`, preserving all existing contract signatures |
| `lib/neon-auth.ts` | new | Lazy server-only `createNeonAuth` instance + `getSignedInUser()` session helper |
| `lib/neon-auth-client.ts` | new | Client-side `createAuthClient()` from `@neon/auth/next` for sign-in, sign-up, and sign-out |
| `app/api/auth/[...path]/route.ts` | new | Proxies Neon Auth endpoints (`/api/auth/sign-in`, `/api/auth/sign-up`, etc.) |
| `lib/db.ts` | changed | Adds `approveFamilyInDb(cnic, approvedBy)` updating `families.status = 'eligible'` and `families.approved_by` |
| `middleware.ts` | new | Refreshes Supabase Auth cookies and redirects signed-out requests for protected pages to `/login` |
| `app/login/page.tsx` | new | Email & password Sign in screen with link to `/signup` |
| `app/signup/page.tsx` | new | Email & password Sign up screen (with optional display name) |
| `app/api/auth/me/route.ts` | new | Returns `{ user: { email, name, role } }` for the signed-in session |
| `app/api/families/approve/route.ts` | new | Server-protected `POST` endpoint enforcing `supervisor` role before calling `approveFamilyInDb` |
| `app/api/desk/route.ts` | changed | Verifies signed-in session (`401` if unauthenticated) |
| `app/api/families/route.ts` | changed | Verifies signed-in session (`401` if unauthenticated) |
| `app/api/stock/route.ts` | changed | Verifies signed-in session (`401` if unauthenticated) |
| `app/api/distribute/route.ts` | changed | Verifies signed-in session (`401` if unauthenticated) |
| `app/components/Nav.tsx` | changed | Displays signed-in user email/name, role badge (`supervisor` / `volunteer`), and **Sign out** button |
| `app/families/page.tsx` | changed | Shows **Approve** button on `review` rows for supervisors and displays `Approved by ...` when present |
| `tests/06-login.test.ts` | new | Vitest unit tests covering `canApprove`, role parsing, `approveFamily` rules, and server authorization guards |
| `.env.example` | changed | Adds `NEXT_PUBLIC_SUPABASE_ANON_KEY` and `SUPERVISOR_EMAILS` placeholders |
| `package.json` | changed | Adds `@supabase/ssr` dependency |

## 3. Data
1. **Environment variables** (in `.env.local` and Vercel Environment Variables, never on GitHub):
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
   SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
   SUPERVISOR_EMAILS=lead@rationdesk.test,supervisor@rationdesk.test
   ```
2. **Approved family record**:
   ```json
   {
     "name": "Kamran Ahmed",
     "cnic": "42101-7777777-1",
     "phone": "03001234567",
     "area": "Korangi",
     "members": 4,
     "income": 40000,
     "status": "eligible",
     "approvedBy": "lead@rationdesk.test"
   }
   ```

## 4. Functions
| Function | Input | Output | Rules |
|---|---|---|---|
| `canApprove(email, supervisorEmailsEnv)` | `email: string \| null \| undefined`, `supervisorEmailsEnv?: string` | `boolean` (case-insensitive, trimmed match against comma-separated list) | A4, A7 |
| `getUserRole(email, supervisorEmailsEnv)` | `email: string`, `supervisorEmailsEnv?: string` | `"supervisor" \| "volunteer"` | A3, A4 |
| `desk.approveFamily(cnic, approvedBy)` | `cnic: string`, `approvedBy: string` | `{ ok: true, status: "eligible", approvedBy: string }` or `{ ok: false, error: string }` | A5, A6 |
| `authorizeApprovalRequest(sessionUser, supervisorsEnv)` | Verified session user + env string | `{ ok: true, approverName: string }` or `{ ok: false, status: 401 \| 403, error: string }` | A2, A5, A7 |

## 5. Screens
- **Sign in (`/login`) and Sign up (`/signup`)**: Clean email & password forms with clear error messages (for wrong credentials or short passwords) and automatic redirect to `/families` after sign-in.
- **Navigation header (`Nav.tsx`)**: Displays `Signed in as <name/email> (<role>)` and a **Sign out** button on every page.
- **Families table (`app/families/page.tsx`)**:
  - For a `supervisor`: rows with `status === "review"` show an **Approve** button; clicking calls `POST /api/families/approve` and updates the row to `eligible` (`Approved by <supervisor>`).
  - For a `volunteer`: no **Approve** button is rendered, and direct `POST /api/families/approve` requests are rejected by the server with `403 Forbidden`.

## 6. Test plan
| Test name | Checks criterion | Test file |
|---|---|---|
| `A1-a: lazy Supabase auth client helper initializes cleanly only when invoked` | A1-a | `tests/06-login.test.ts` |
| `A2-a: authorizeApprovalRequest returns 401 when no user session is signed in` | A2-a | `tests/06-login.test.ts` |
| `A3-a: getUserRole returns volunteer for non-supervisor signed-in users and supervisor for listed emails` | A3-a | `tests/06-login.test.ts` |
| `A4-a: canApprove matches comma-separated SUPERVISOR_EMAILS case-insensitively with whitespace trimmed` | A4-a | `tests/06-login.test.ts` |
| `A5-a: approveFamily promotes a review family to eligible, records approvedBy, and unlocks distribute()` | A5-a | `tests/06-login.test.ts` |
| `A6-a: approveFamily refuses unregistered, already-eligible, and not_eligible families without changes` | A6-a | `tests/06-login.test.ts` |
| `A7-a: authorizeApprovalRequest returns 403 Forbidden for a signed-in volunteer and blocks approval` | A7-a | `tests/06-login.test.ts` |

## 7. Risks
- **Email confirmation blocking instant sign-in during demo**: In Supabase Dashboard -> Authentication -> Providers -> Email, disable *"Confirm email"* for the bootcamp demo (or handle confirmation notice clearly) so new test accounts (`vol1@rationdesk.test`) can sign in immediately without real inbox delivery.
- **Trusted redirect URLs on Vercel**: Add both `http://localhost:3000/**` and the live `https://*.vercel.app/**` URL under Supabase Dashboard -> Authentication -> URL Configuration so live sign-in/sign-out redirects never fail with invalid redirect origin.
- **Trusting `getSession()` instead of `getUser()` on the server**: In `@supabase/ssr`, always call `supabase.auth.getUser()` inside server routes and middleware so JWT authenticity is verified with Supabase Auth rather than trusting unverified cookie JSON.
