# Spec: Sign in with roles and supervisor approvals

- Feature: 06 Login and roles (Optional Level 3)
- Status: Checked

> A spec says WHAT and WHY. Do not write code, file names or libraries here.

## 1. Goal
Once desk records live online, anonymous visitors on the internet must not be able to view family records or hand out rations, and regular volunteers must not be able to approve borderline `review` cases on their own. This feature requires every user to sign in with email and password, displays who is signed in on every page, separates `volunteer` and `supervisor` roles, and lets only a supervisor approve `review` families (and any supervisor-only client-change actions) with server-enforced security.

## 2. User stories
- As a welfare desk coordinator, I want every screen except sign-in and sign-up protected behind email-and-password login, so that strangers cannot read or alter family and ration data.
- As a volunteer or supervisor, I want every page to show my signed-in identity, my role, and a sign-out button, so that everyone sharing a desk laptop knows whose account is active.
- As a supervisor, I want to approve a `review` family so its status becomes `eligible` with my own identity recorded as the approver, while the server blocks volunteers from approving even if they call the server directly.

## 3. Rules
- A1: Users can create an account (sign up), sign in, and sign out using an email address and password.
- A2: Every page and every server action except sign-in and sign-up requires an authenticated user; signed-out visitors are redirected to sign in, and unauthenticated server requests are refused.
- A3: Every protected page shows who is currently signed in (their email or name and whether their role is `supervisor` or `volunteer`) along with a Sign out action.
- A4: Roles are determined from the configured supervisor email list: if a signed-in user's email matches an email in that list (ignoring uppercase/lowercase differences and surrounding spaces), their role is `supervisor`; every other signed-in user is a `volunteer`.
- A5: A `supervisor` can approve a registered family whose current status is `review`; upon approval, the family's status becomes `eligible`, the supervisor's own verified identity (name or email from the server session) is saved as the approver, and the family can then receive monthly ration. Any action that client changes designate as needing a supervisor also uses this same supervisor check and verified supervisor identity.
- A6: Approving an unregistered CNIC, a family already `eligible`, or a family with status `not_eligible` is refused with a clear message and changes nothing.
- A7: A `volunteer` is never allowed to approve a `review` family or any supervisor-only action; hiding the Approve button on screen is only a convenience, and the server itself must refuse any approval request made by a volunteer.

## 4. Acceptance criteria
- A1-a: Given a new desk volunteer with made-up email `vol1@rationdesk.test` and a valid password, when they sign up, sign out, and sign back in, then sign-in succeeds and opens the desk app.
- A2-a: Given a visitor is signed out, when they try to open the Families, Stock, Distribution, or Report screens, then they are sent to the sign-in screen; and when a signed-out request calls a protected server action directly, it is refused as unauthorized (`401`).
- A3-a: Given `vol1@rationdesk.test` is signed in as a volunteer, when viewing any desk screen, then the header displays `vol1@rationdesk.test` with role `volunteer` and a Sign out button.
- A4-a: Given the configured supervisor email list is `"lead@rationdesk.test, Admin.Karachi@rationdesk.test "`, when checking role and approval permission for `"admin.karachi@rationdesk.test"`, then the user is recognized as a `supervisor` who can approve; when checking `"vol1@rationdesk.test"` or an empty email `""`, then the user is treated as a `volunteer` who cannot approve.
- A5-a: Given `Kamran` (`42101-7777777-1`, 4 members, income `40000`) is registered with status `review`, when signed-in supervisor `lead@rationdesk.test` approves `42101-7777777-1`, then the family's status becomes `eligible`, the recorded approver is `lead@rationdesk.test`, and `Kamran` can now receive a monthly ration slip.
- A6-a: Given `Rashid` (`42101-1111111-1`) is already `eligible`, `Tariq` (`42101-8888888-1`) is `not_eligible`, and `42101-9999999-1` is unregistered, when a supervisor attempts to approve any of the three, then each attempt is refused with a clear message and no family record changes.
- A7-a: Given `Kamran` (`42101-7777777-1`) has status `review` and `vol1@rationdesk.test` is signed in as a `volunteer`, when `vol1@rationdesk.test` sends an approval request directly to the server endpoint, then the server refuses with `403 Forbidden` and `Kamran` remains `review` with no approver set.

## 5. Edge cases
- `SUPERVISOR_EMAILS` setting is empty or missing: nobody crashes; every signed-in user defaults safely to `volunteer` and all approval attempts are refused on the server.
- Supervisor email typed in mixed case during sign-in (`"LEAD@RationDesk.test"`) while configured in lowercase (`"lead@rationdesk.test"`): normalized with trim + lowercase so the supervisor is recognized reliably.
- Volunteer tries to spoof an approver name in the request payload: the server ignores any client-supplied approver name and always reads the user's email/name from the verified server session cookie.
- Approving the same `review` family twice: once approved, its status is `eligible`, so a second approval click is cleanly refused by A6 without overwriting the original approver.

## 6. Not included
- Social OAuth logins (such as Google or GitHub login) — email and password only
- Self-service role promotion inside the UI (supervisor emails come exclusively from server environment configuration)
- Rejecting or deleting a `review` family permanently

## 7. Questions and client answers
| Question | Client's answer |
|---|---|
| How do we decide whether a signed-in person is a supervisor or a volunteer? | Keep a comma-separated list of supervisor emails in the `SUPERVISOR_EMAILS` environment setting. Anyone signed in with one of those emails is a supervisor; everyone else is a volunteer. |
| Is hiding the "Approve" button from volunteers enough? | No. A volunteer could still call the server directly. The server must check the signed-in session and refuse volunteers every time. |
| Can a supervisor approve a `not_eligible` family (income above Rs 12,000 per person)? | No. Only families with status `review` (Rs 8,000.01 to Rs 12,000 per person) can be approved into `eligible`. |
| Whose name is saved when a supervisor approves a family or a supervisor-only change action? | Always use the signed-in supervisor's own name or email from their verified login session. |

## 8. Change log
- v1 (2026-12-12): first version (email/password authentication via Supabase Auth + server-enforced roles)
