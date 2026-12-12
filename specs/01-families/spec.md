# Spec: Register families and check eligibility

- Feature: 01 Families
- Status: Checked

> A spec says WHAT and WHY. Do not write code, file names or libraries here.

## 1. Goal
Volunteers at the Karachi welfare desk currently record families in a paper register, making it easy to register the same household twice or miscalculate income thresholds. This feature lets volunteers register a family once, automatically determine whether the family is eligible, under review, or not eligible, and view registered families safely with masked CNICs.

## 2. User stories
- As a desk volunteer, I want to register a family with its head's details, family size, and monthly income, so that the desk immediately knows if the family qualifies for monthly ration.
- As a desk volunteer, I want invalid details and duplicate CNICs to be refused with a clear message without saving bad records, so that the register stays accurate.
- As a desk volunteer, I want every displayed CNIC to hide its middle digits, so that family privacy is protected on shared screens.

## 3. Rules
- R1: Every family must have a non-empty head-of-family name (blank or spaces-only names are refused; leading and trailing spaces around a valid name are trimmed).
- R2: Every CNIC must match the exact pattern of 5 digits, a dash, 7 digits, a dash, and 1 digit (such as 42101-1234567-1), with no spaces or letters.
- R3: Every phone number must be exactly 11 digits starting with 03 (such as 03001234567), with no spaces or dashes.
- R4: The family's area must be one of the five served Karachi areas: Naya Nazimabad, Orangi, Korangi, Lyari, or Malir.
- R5: Family members must be a whole number from 1 to 20 inclusive.
- R6: Monthly income of the whole family must be a whole number of rupees, 0 or greater.
- R7: The same CNIC cannot be registered more than once; a second registration with an existing CNIC is refused and leaves the original family record unchanged.
- R8: Eligibility status is decided by exact income per person (monthly income divided by family members, without rounding first):
  - up to Rs 8,000 per person (8,000 or less): `eligible`
  - more than Rs 8,000 and up to Rs 12,000 per person: `review`
  - more than Rs 12,000 per person: `not_eligible` (shown on screen as not eligible)
- R9: A full CNIC is never shown on screen; its middle 7 digits are always masked with asterisks like `42101-*******-1`.
- R10: If any registration rule fails, nothing is saved and the volunteer sees a clear, simple error message.

## 4. Acceptance criteria
- R1-a: Given an empty desk, when a volunteer registers a family with name `""`, CNIC `42101-1234567-1`, phone `03001234567`, area `Orangi`, members `4`, and income `20000`, then registration is refused with a clear error and nothing is saved.
- R1-b: Given an empty desk, when a volunteer registers a family with whitespace-only name `"   "`, CNIC `42101-1234567-1`, phone `03001234567`, area `Orangi`, members `4`, and income `20000`, then registration is refused and nothing is saved.
- R2-a: Given an empty desk, when a volunteer registers Rashid Ali with valid CNIC `42101-1234567-1`, phone `03001234567`, area `Orangi`, members `4`, and income `20000`, then registration succeeds and the family is saved.
- R2-b: Given an empty desk, when a volunteer registers Rashid Ali with CNIC `4210112345671` (missing dashes) or `42101-123456-1` (6 middle digits) or ` 42101-1234567-1 ` (spaces), then registration is refused and nothing is saved.
- R3-a: Given an empty desk, when a volunteer registers Rashid Ali with CNIC `42101-1111111-1` and a 10-digit phone `0300123456`, then registration is refused and nothing is saved.
- R3-b: Given an empty desk, when a volunteer registers Rashid Ali with CNIC `42101-1111111-1` and a 12-digit phone `030012345678` or a phone `02131234567` not starting with `03`, then registration is refused and nothing is saved.
- R4-a: Given an empty desk, when a volunteer registers a family in `Clifton` (not one of the 5 allowed areas) with CNIC `42101-2222222-1`, phone `03001234567`, members `4`, and income `20000`, then registration is refused and nothing is saved.
- R5-a: Given an empty desk, when a volunteer registers a family with `0` members (just below the lower limit of 1), CNIC `42101-3333333-1`, phone `03001234567`, area `Lyari`, and income `0`, then registration is refused and nothing is saved.
- R5-b: Given an empty desk, when a volunteer registers a family with `1` member (at the lower limit) and income `8000`, CNIC `42101-3333334-1`, phone `03001234567`, and area `Lyari`, then registration succeeds with status `eligible`.
- R5-c: Given an empty desk, when a volunteer registers a family with `20` members (at the upper limit) and income `160000`, CNIC `42101-3333335-1`, phone `03001234567`, and area `Lyari`, then registration succeeds with status `eligible`.
- R5-d: Given an empty desk, when a volunteer registers a family with `21` members (just above the upper limit of 20) or `2.5` members (not a whole number), CNIC `42101-3333336-1`, phone `03001234567`, area `Lyari`, and income `20000`, then registration is refused and nothing is saved.
- R6-a: Given an empty desk, when a volunteer registers a family of `4` with monthly income `0` (at the lower limit of 0), CNIC `42101-4444444-1`, phone `03001234567`, and area `Malir`, then registration succeeds with status `eligible`.
- R6-b: Given an empty desk, when a volunteer registers a family of `4` with monthly income `-1` (just below 0) or `20000.5` (not a whole number), CNIC `42101-4444445-1`, phone `03001234567`, and area `Malir`, then registration is refused and nothing is saved.
- R7-a: Given a family is already registered with CNIC `42101-5555555-1` and name `Rashid Ali`, when a volunteer tries to register `Sana Bibi` with the same CNIC `42101-5555555-1`, then registration is refused and looking up `42101-5555555-1` still returns `Rashid Ali`.
- R8-a: Given a family of `5` with monthly income `40000` (exactly Rs 8,000 per person, at the eligible limit), when registered with CNIC `42101-6666661-1`, phone `03001234567`, and area `Korangi`, then its status is `eligible`.
- R8-b: Given a family of `3` with monthly income `24001` (Rs 8,000.33 per person, just above Rs 8,000), when registered with CNIC `42101-6666662-1`, phone `03001234567`, and area `Korangi`, then its status is `review`.
- R8-c: Given a family of `4` with monthly income `48000` (exactly Rs 12,000 per person, at the review limit), when registered with CNIC `42101-6666663-1`, phone `03001234567`, and area `Naya Nazimabad`, then its status is `review`.
- R8-d: Given a family of `3` with monthly income `36001` (Rs 12,000.33 per person, just above Rs 12,000), when registered with CNIC `42101-6666664-1`, phone `03001234567`, and area `Naya Nazimabad`, then its status is `not_eligible`.
- R9-a: Given the CNIC `42101-1234567-1`, when it is masked for display, then it becomes `42101-*******-1`.
- R10-a: Given one valid family is already saved on the desk, when a second registration fails validation (such as invalid area or negative income), then a clear error message is returned and the saved data still contains only the first family.

## 5. Edge cases
- Income per person has decimals (such as Rs 24,001 across 3 members = Rs 8,000.33): never round down to 8,000; any amount strictly greater than 8,000 falls into `review`, and any amount strictly greater than 12,000 falls into `not_eligible`.
- Family with Rs 0 monthly income (complete unemployment): accepted as valid whole-number rupees, resulting in Rs 0 per person (`eligible`).
- CNIC with extra spaces (such as `" 42101-1234567-1 "`) or wrong dash positions (such as `"4210-11234567-1"`): refused without saving.
- Area typed in wrong letter case (such as `"orangi"` instead of `"Orangi"`): refused because area must match one of the five official area names exactly.

## 6. Not included
- Editing or deleting a registered family
- Approving a `review` family (handled later in the optional login and supervisor role feature)
- Sending SMS or WhatsApp confirmation messages

## 7. Questions and client answers
| Question | Client's answer |
|---|---|
| Is a monthly income of Rs 0 allowed? | Yes. If a family currently has no income at all, 0 is a valid whole number and makes them eligible. |
| What happens at exact income boundaries: Rs 8,000 and Rs 12,000 per person, or Rs 8,000.33? | Exactly Rs 8,000 is `eligible`. Anything above 8,000 (even 8,000.33) up to and including Rs 12,000 is `review`. Anything above 12,000 is `not_eligible`. Do not round before comparing. |
| Should CNICs or phone numbers with spaces be accepted? | No. CNIC must strictly be `12345-1234567-1` and phone must strictly be 11 digits starting with `03`. Head-of-family name may have accidental leading/trailing spaces trimmed, as long as it is not empty. |
| Can a family with `review` or `not_eligible` status still be saved in the family list? | Yes. Save every valid registration with its calculated status so volunteers can see who was already checked and avoid re-checking them. |

## 8. Change log
- v1 (2026-12-12): first version
