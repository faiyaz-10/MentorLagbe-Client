# MentorLagbe — Smart Tuition & Mentorship Platform (Client)

Frontend web application for **MentorLagbe**, built with Next.js App Router, React 19, and TypeScript.

Students and parents often rely on scattered social posts and informal messages to find tutors, making it hard to compare fees, modes, and weekly schedules. MentorLagbe centralizes discovery behind admin-reviewed listings, structured applications, saved shortlists, verified student reviews, and dedicated workspaces for Students, Tutors, and Administrators.

**Live Demo:** `YOUR_DEPLOYED_CLIENT_URL` · **Client Repo:** [github.com/faiyaz-10/MentorLagbe-Client](https://github.com/faiyaz-10/MentorLagbe-Client.git) · **Server Repo:** [github.com/faiyaz-10/MentorLagbe-Server](https://github.com/faiyaz-10/MentorLagbe-Server.git) · **Backend Docs:** [../server/README.md](../server/README.md)

---

## Table of Contents

- [Key Features](#key-features)
- [Technology Stack](#technology-stack)
- [Application Routes](#application-routes)
- [User Interface Highlights](#user-interface-highlights)
- [Project Structure](#project-structure)
- [Installation & Local Development](#installation--local-development)
- [Environment Variables](#environment-variables)
- [Authentication & API Communication](#authentication--api-communication)
- [Deployment](#deployment)
- [Related Documentation](#related-documentation)

---

## Key Features

### Authentication & User Experience

- **Email/password sign-up & sign-in:** BetterAuth integration at `/sign-up` (offers `Student` and `Tutor` only — never `Admin`) and `/sign-in` with inline validation, `maxLength` guards, password visibility toggles, and non-enumerating error handling.
- **Role-based navigation & redirects:** Navbar profile menu and dashboard navigation adapt dynamically to the authenticated role; `/sign-in` validates `?redirect=` targets through `safeRedirectPath()` to block open redirects.
- **Protected dashboard access:** `DashboardShell` redirects unauthenticated visitors to `/sign-in` and prevents cross-role route rendering while redirecting users to their own workspace.
- **Shared profile management (`/dashboard/profile`):** Update name, phone, bio, and profile image (ImgBB file upload with live progress bar or HTTP/HTTPS URL fallback) with immediate BetterAuth session refresh.

### Student Experience

- **Tuition discovery (`/tuitions`):** Debounced server-side search (title and subject), combinable subject, class-level, and Online/Offline filters, one-click filter reset, result range display, and numbered pagination (`9` listings per page).
- **Listing details & ratings (`/tuitions/[id]`):** Full banner, fee/schedule/mode breakdown, sanitized public tutor profile, application modal, bookmark toggle, and student reviews section showing average rating, total count, and existing-review feedback.
- **Applications & tracking (`/dashboard/student/my-applications`):** Submit applications with phone, preferred schedule, and note; cancel `pending` requests with confirmation; jump directly to `#reviews` once `accepted`.
- **Saved tuition shortlist (`/dashboard/student/saved`):** Bookmark from landing cards, browse cards, or detail pages; Free accounts cap at `5` saved listings with an upgrade prompt, while Pro students save unlimited tuitions.
- **Verified review submission:** Interactive `1–5` star picker and `10–1000`-character feedback form with live counter, shown only to students whose application is `accepted` and who have not reviewed yet.
- **Student overview (`/dashboard/student`):** Live database counts for total, pending, accepted, and rejected applications plus current subscription plan.

### Tutor Experience

- **Tuition creation (`/dashboard/tutor/post-tuition`):** Validated form covering title, subject, class level, mode, location, monthly fee (`৳500–৳500,000`), days per week, description, and required ImgBB banner upload (`JPG`, `PNG`, `WEBP`, `GIF`, max `8MB`).
- **Subscription quota awareness:** Displays remaining Free posts (`2` max non-deleted listings across pending/approved/rejected/active/closed) and surfaces an upgrade prompt for Pro Tutor (`$15/mo`, unlimited listings).
- **Portfolio CRUD (`/dashboard/tutor/my-tuitions`):** Edit listings via modal (resubmits for admin review), toggle `Active` / `Closed` visibility, and delete posts with confirmation dialogs.
- **Applicant review (`/dashboard/tutor/applicants`):** Filter incoming applications by status (`all`, `pending`, `accepted`, `rejected`), see `PRO PRIORITY` flags, inspect student contact/schedule/note details, and accept or decline pending requests.
- **Tutor overview (`/dashboard/tutor`):** Live stats for total posted listings, active & approved count, pending count, applicants received, and current plan.

### Administrator Experience

- **Platform overview (`/dashboard/admin`):** Live KPIs across total users, total tutors, pending/approved tuitions, verified paid Stripe revenue, recent members, and recent paid transactions.
- **User management (`/dashboard/admin/users`):** Debounced member search and role selector (`student`, `tutor`, `admin`) with confirmation prompts for admin changes and self-role-change disabled.
- **Tuition moderation (`/dashboard/admin/tuitions`):** Queue filter (`pending`, `approved`, `rejected`, `all`), listing inspection with active/closed badges, and one-click approve/reject controls.
- **Transaction ledger (`/dashboard/admin/transactions`):** Search by user/email/ID, filter by role/status, sort by date or amount, view paid totals, and export formula-safe CSV files.

### Payment & Subscription

- **Transparent plan tiers (`/pricing`):** Student/Tutor switcher comparing Free (`$0`) vs Pro Student (`$10/mo`) and Pro Tutor (`$15/mo`), blocking wrong-role and admin checkout attempts client-side (and enforced server-side).
- **Stripe-hosted Checkout:** Initiates server-generated sessions with loading state and duplicate-click protection; redirects to Stripe Checkout.
- **Verified return pages (`/payment/success`, `/payment/cancel`):** Success page validates the session against `POST /api/payments/verify`, polls up to `5` times during delayed confirmation, renders a receipt (plan, USD amount, transaction ID, date), and refreshes session state; cancel page leaves the plan untouched.
- **Plan status visibility:** Current plan (`Free` / `Pro`) displayed across sidebar profile badges, Student/Tutor overview cards, profile summary, and Post a Tuition quota banners.

### Interface & Accessibility

- **Responsive layouts:** Tuned from `320px` mobile to `1920px` desktop with `overflow-x: clip` (preserving sticky headers), mobile navigation drawer, collapsible desktop sidebar, and horizontal table containment inside `.dashboard-table-wrap`.
- **Global dark/light theme:** `next-themes` (`attribute="class"`, `defaultTheme="system"`, `enableSystem`) with accessible toggles in both the public navbar and dashboard topbar.
- **Loading, errors & feedback:** Route-level `loading.tsx` skeletons, custom `not-found.tsx`, `error.tsx`, `global-error.tsx`, and `dashboard/error.tsx`, inline validation messages, `aria-label` / `aria-current` / `aria-pressed` attributes, and Sonner toast notifications.
- **Motion safety:** Framer Motion transitions wrapped in `<MotionConfig reducedMotion="user">` alongside CSS `@media (prefers-reduced-motion: reduce)` guards.

---

## Technology Stack

| Category | Technology | Version | Purpose |
| --- | --- | --- | --- |
| Framework | `next` (App Router, Turbopack) | `16.5.1` | Routing, SSR/static generation & production bundling |
| UI Library | `react` / `react-dom` | `19.3.1` | Component rendering and client interactivity |
| Language | `typescript` | `^5.9.3` | Static typing across pages, API helpers & models |
| Authentication | `better-auth` | `^1.7.30` | React session hook, sign-up/sign-in/out & JWT client plugin |
| Animation | `framer-motion` | `^14.14.0` | Scroll reveals, hero stagger & reduced-motion config |
| Icons | `lucide-react`, `react-icons` | `^1.90.0`, `^5.7.0` | UI iconography and social brand icons (`SiInstagram`, `SiX`, `FaLinkedin`) |
| Theming | `next-themes` | `^0.4.4` | Persistent light/dark/system theme management |
| Notifications | `sonner` | `^1.7.1` | Accessible toast feedback for mutations and errors |
| Styling | Custom CSS (`src/app/globals.css`) | — | Semantic tokens, `Sora` display + `Plus Jakarta Sans` body |

**Runtime requirement:** Node.js `>=20.19.0` (`package.json` `engines`).

---

## Application Routes

| Route | Purpose | Access Level |
| --- | --- | --- |
| `/` | Landing page (hero search, featured tuitions, How It Works, subjects, Why MentorLagbe, pricing preview, stats, workflow highlights, CTA) | Public |
| `/tuitions` | Server-side search, filters, and pagination for approved/active listings | Public |
| `/tuitions/[id]` | Tuition details, public tutor profile, apply modal, bookmark & reviews | Public (apply/bookmark/review: Student) |
| `/pricing` | Student & Tutor Free vs Pro comparison and Stripe Checkout trigger | Public (checkout: Student / Tutor) |
| `/how-it-works` | Step-by-step learner and tutor guide | Public |
| `/sign-in` | Email/password login with safe redirect support | Public |
| `/sign-up` | Student or Tutor registration | Public |
| `/payment/success` | Stripe Checkout verification, receipt, and delayed-webhook polling | Authenticated |
| `/payment/cancel` | Cancelled Checkout notice with links back to pricing/home | Public |
| `/dashboard` | Redirects authenticated users to their role dashboard | Authenticated |
| `/dashboard/profile` | Profile editor, ImgBB avatar upload, role/plan summary | Authenticated |
| `/dashboard/student` | Student overview KPIs, recent applications & plan card | Student |
| `/dashboard/student/my-applications` | Application table, pending cancel, accepted review link | Student |
| `/dashboard/student/saved` | Saved tuition shortlist with remove action | Student |
| `/dashboard/student/saved-tuitions` | Alias route rendering the saved shortlist page | Student |
| `/dashboard/tutor` | Tutor overview KPIs, latest listings & plan card | Tutor |
| `/dashboard/tutor/post-tuition` | Validated tuition creation form & banner upload | Tutor |
| `/dashboard/tutor/my-tuitions` | Edit, active/closed toggle, and delete own listings | Tutor |
| `/dashboard/tutor/applicants` | Filter and accept/reject pending applicants | Tutor |
| `/dashboard/admin` | Platform stats, recent members & verified paid revenue | Admin |
| `/dashboard/admin/users` | Search members and update roles | Admin |
| `/dashboard/admin/tuitions` | Moderation queue (approve/reject) | Admin |
| `/dashboard/admin/transactions` | Verified Stripe payments, filters, sort & CSV export | Admin |

---

## User Interface Highlights

- **Design system (`src/app/globals.css`):** Forest-green brand palette (`#073224`, `#0f7a57`, `#e3f5ec`, warm off-white `#f4f7f5`) paired with deep-forest dark mode (`#05130e`, `#0b1f17`). Typography uses `Sora` for headings/metrics and `Plus Jakarta Sans` for body copy.
- **Reusable components (`src/components/`):** `Navbar`, `Footer`, `DashboardShell`, `Brand`, `SectionHeading`, `TuitionCard`, `TuitionForm`, `UploadField`, `StatCard`, `StatusBadge`, `EmptyState`, `Skeleton*` primitives, `ThemeProvider`, `ThemeToggle`, `Reveal`, `ScrollProgress`, and `SiteFrame`.
- **Navigation & shell:** Floating glass public navbar with mobile drawer; SaaS dashboard layout featuring a collapsible desktop sidebar, mobile slide-over drawer, role/plan profile badges, and topbar quick profile link.
- **State & data flow:** BetterAuth `useSession()` manages authentication state; pages fetch live data through `apiFetch()` / `publicFetch()` (`cache: "no-store"`) with local React state, skeleton placeholders, and Sonner error/success notifications.

---

## Project Structure

```text
client/
├── .env.example
├── .gitignore
├── next.config.ts
├── package.json
├── tsconfig.json
└── src/
    ├── app/
    │   ├── globals.css
    │   ├── layout.tsx
    │   ├── loading.tsx / error.tsx / global-error.tsx / not-found.tsx
    │   ├── page.tsx
    │   ├── how-it-works/
    │   ├── pricing/
    │   ├── sign-in/
    │   ├── sign-up/
    │   ├── payment/              # success/, cancel/, loading.tsx
    │   ├── tuitions/             # page.tsx, [id]/page.tsx, loading.tsx
    │   └── dashboard/            # layout, profile, student/, tutor/, admin/
    ├── components/               # Shared UI, shell, cards, forms, skeletons, theme
    └── lib/
        ├── api.ts                # Authenticated API wrapper & formatters
        ├── auth-client.ts        # BetterAuth React client + jwtClient
        └── types.ts              # Shared TypeScript interfaces
```

---

## Installation & Local Development

```bash
git clone https://github.com/faiyaz-10/MentorLagbe-Client.git
cd client
npm install
```

Create your local environment file:

```bash
# macOS / Linux
cp .env.example .env.local

# Windows (PowerShell)
Copy-Item .env.example .env.local
```

Start the MentorLagbe backend on `http://localhost:5000`, then run:

```bash
npm run dev       # Development server at http://localhost:3000
npm run typecheck # TypeScript check (tsc --noEmit)
npm run build     # Optimized production build
npm run start     # Serve production build
```

---

## Environment Variables

| Variable | Purpose | Visibility | Required |
| --- | --- | --- | --- |
| `NEXT_PUBLIC_API_URL` | Express backend base URL (without trailing `/api`) | Public (browser) | Yes |
| `NEXT_PUBLIC_BETTER_AUTH_URL` | BetterAuth backend base URL (falls back to `NEXT_PUBLIC_API_URL`) | Public (browser) | Yes |
| `NEXT_PUBLIC_SITE_URL` | Public origin of the Next.js frontend (metadata base) | Public (browser) | Yes |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | Optional Stripe publishable key (`pk_test_` / `pk_live_`); hosted Checkout does not require it | Public (browser) | No |

Safe `.env.example` template:

```env
# Public browser configuration (safe to expose — never put secrets here).
NEXT_PUBLIC_API_URL=http://localhost:5000
NEXT_PUBLIC_BETTER_AUTH_URL=http://localhost:5000
NEXT_PUBLIC_SITE_URL=http://localhost:3000
# Optional: only needed if you add Stripe Elements / client-side Stripe.js.
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=
```

Never place server secrets (`STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `MONGODB_URI`, `BETTER_AUTH_SECRET`, `IMGBB_API_KEY`) in any `NEXT_PUBLIC_*` variable.

---

## Authentication & API Communication

- `src/lib/auth-client.ts` configures `createAuthClient` with `credentials: "include"`, `jwtClient()`, and `inferAdditionalFields()` (`role`, `phone`, `bio`, `image`, plus read-only `plan` and `savedTuitionIds`).
- `apiFetch()` in `src/lib/api.ts` requests a short-lived signed `EdDSA` JWT via `authClient.token()` before each protected request and attaches `Authorization: Bearer <token>` (tokens are never persisted to `localStorage` or `sessionStorage`).
- Public endpoints use `publicFetch()` or `apiFetch(..., { auth: false })`.
- `UploadField` sends multipart uploads via `XMLHttpRequest` directly to `POST /api/uploads/image` with the Bearer JWT so upload progress renders live while `IMGBB_API_KEY` remains server-only.

---

## Deployment

Compatible with **Vercel** (Next.js App Router):

1. Import the `client` repository into Vercel (build command: `npm run build`).
2. Set `NEXT_PUBLIC_API_URL`, `NEXT_PUBLIC_BETTER_AUTH_URL`, and `NEXT_PUBLIC_SITE_URL` to your HTTPS production origins.
3. Add the exact Vercel URL to `FRONTEND_URL` on the Express backend so CORS and cross-origin `SameSite=None; Secure` cookies work properly.
4. Keep all private keys strictly on the backend host.

---

## Related Documentation

- Backend architecture, MongoDB collections, security model, seeding, and full API reference: **[../server/README.md](../server/README.md)**
- Full-stack overview, Mermaid system architecture, and author details: **[../README.md](../README.md)**
