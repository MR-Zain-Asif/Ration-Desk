<div align="center">

# 🌾 Ration Desk — Karachi Welfare Distribution Portal

**Spec-Driven · Real-Time Cloud Database · Role-Based Access Control**

[![Live App](https://img.shields.io/badge/Live%20App-Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white)](https://rationdesk-tawny.vercel.app)
[![Next.js](https://img.shields.io/badge/Next.js-16%20App%20Router-0f4c81?style=for-the-badge&logo=nextdotjs&logoColor=white)](https://nextjs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-Strict-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vitest](https://img.shields.io/badge/Tests-78%20Passing-15803d?style=for-the-badge&logo=vitest&logoColor=white)](https://vitest.dev/)
[![Supabase](https://img.shields.io/badge/Database-Supabase%20Postgres-3ECF8E?style=for-the-badge&logo=supabase&logoColor=white)](https://supabase.com/)
[![Neon Auth](https://img.shields.io/badge/Auth-Neon%20Auth-00E599?style=for-the-badge&logo=neon&logoColor=black)](https://neon.tech/)

**Live Link:** [https://rationdesk-tawny.vercel.app](https://rationdesk-tawny.vercel.app) 

</div>

---

## 🎯 What It Does

**Ration Desk** replaces paper registers and WhatsApp logs for a Karachi welfare desk. Volunteers register families with automatic income-per-person eligibility checks, manage 5 ration items in bulk, issue numbered monthly slips with one-click CNIC selection, and export masked-CNIC CSV audit reports—backed by **Supabase Postgres (RLS)** and **Neon Auth** (`volunteer` & `supervisor` roles).

---

## ✨ Features Implemented

| Module | Status | Highlights | Spec |
|---|---|---|---|
| 👨‍👩‍👧‍👦 **Families** | ✅ Done | CNIC/Phone validation, 5 Karachi areas, exact eligibility (`<=8k`, `8k–12k`, `>12k`), masked CNICs | [`specs/01-families/`](specs/01-families/) |
| 📦 **Stock** | ✅ Done | 5 items (`flour`, `rice`, `sugar`, `oil`, `daal`), Small/Large package chart, `< 5 Large` low-stock alerts | [`specs/02-stock/`](specs/02-stock/) |
| 🧾 **Distribution Day** | ✅ Done | Once-per-calendar-month (`YYYY-MM`) guard, atomic stock deduction, sequential `SLIP-XXXX` | [`specs/03-distribution/`](specs/03-distribution/) |
| 📊 **Monthly Report** | ✅ Done | Area breakdown, stock used, unserved eligible list in registration order, Excel CSV export | [`specs/04-report/`](specs/04-report/) |
| 🗄️ **Cloud Database** | ✅ Done | Normalized Supabase Postgres (`families`, `stock`, `distributions`, `meta_state`) with RLS | [`specs/05-database/`](specs/05-database/) |
| 🔐 **Auth & Roles** | ✅ Done | Neon Auth email/password, middleware protection, server-enforced `supervisor` approvals (`403` for volunteers) | [`specs/06-login/`](specs/06-login/) |
| 📈 **Desk Dashboard** | ✅ Done | Live home stats, family search & area/status filters, recent ration slips history | [`specs/07-desk-dashboard/`](specs/07-desk-dashboard/) |
| 🎯 **CNIC Picker Popup** | ✅ Done | Click-to-pick unserved eligible families, live package-readiness preview, Copy/Print slip, `LOW`/`OK` badges | [`specs/08-distribution-picker/`](specs/08-distribution-picker/) |
| 🛡️ **Review Queue** | ✅ Done | Dedicated `/review` queue with Income/Person, **Approve & Give Ration** flow, package capacity | [`specs/09-review-queue-and-workflow/`](specs/09-review-queue-and-workflow/) |
| 🎨 **Pure White UI** | ✅ Done | Dedicated Hero section, 2-column forms, receipt-style printable slips, clean tables | [`specs/10-white-theme-ui/`](specs/10-white-theme-ui/) |
| 📤 **Restock & Audit** | ✅ Done | One-click restock prefill, all-slips CSV export, area coverage progress bars | [`specs/11-audit-and-export/`](specs/11-audit-and-export/) |
| ⚡ **5-Box Bulk Stock** | ✅ Done | 5 side-by-side item boxes, `+10 Small/Large` presets, `%` bars, today's summary, role guide | [`specs/12-bulk-stock-and-volunteer-tools/`](specs/12-bulk-stock-and-volunteer-tools/) |

---

## 🏗️ Architecture & Security

```mermaid
flowchart LR
    U["Volunteer / Supervisor Browser"] -->|HTTPS + Auth Cookie| MW["Next.js Middleware"]
    MW -->|Protected Routes| UI["Pure White UI Pages"]
    UI -->|Authenticated API Calls| API["Server API Routes (/api/*)"]
    API -->|Session & Role Check| NA["Neon Auth (@neon/auth)"]
    API -->|Pure Business Rules| CORE["lib/ration-desk.ts (R1–R26)"]
    API -->|Service Role Key| DB["Supabase Postgres (RLS Enabled)"]
```

- 🔒 **Zero Client Secret Leaks:** `SUPABASE_SERVICE_ROLE_KEY`, `NEON_AUTH_COOKIE_SECRET`, and `SUPERVISOR_EMAILS` never enter the browser bundle.
- 🛡️ **Row Level Security (RLS):** Enabled on all 4 Supabase tables; anonymous public-key queries return `0` rows.
- 🕵️ **Privacy First:** Full CNICs are masked (`42101-*******-1`) across all screens and CSV exports, and phone numbers are redacted from client API responses.

---

## 🚀 Quick Start (Local)

```bash
# 1. Install dependencies
npm install

# 2. Copy .env.example to .env.local and add your Supabase + Neon Auth keys
cp .env.example .env.local

# 3. Start development server
npm run dev
```

Open **http://localhost:3000** in your browser.

---

## 🧪 Tests & Build

```bash
npm test       # ✅ 11 test files · 78 passing tests (Vitest)
npm run build  # ✅ Next.js TypeScript & production build check
```

---

<div align="center">

Built with ❤️ by **MR-Zain-Asif** 

</div>
