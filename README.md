# MentorLagbe — Client

**Smart Tuition & Mentorship Platform (Next.js App Router Frontend)**

MentorLagbe connects students and parents with tutors through curated, admin-reviewed tuition listings, structured applications, saved shortlists, student reviews, and role-based dashboards. This repository contains the frontend web application built with Next.js App Router, React 19, and TypeScript.

## Table of Contents

- [Live Demo & Repositories](#live-demo--repositories)
- [Key Features](#key-features)
- [Technology Stack](#technology-stack)
- [Project Structure](#project-structure)
- [Installation & Setup](#installation--setup)
- [Environment Variables](#environment-variables)
- [Running Locally](#running-locally)
- [Authentication & User Roles](#authentication--user-roles)
- [Payment Integration (Stripe)](#payment-integration-stripe)
- [Image Upload (ImgBB)](#image-upload-imgbb)
- [Available Scripts](#available-scripts)
- [Deployment (Vercel)](#deployment-vercel)
- [Troubleshooting](#troubleshooting)

---

## Live Demo & Repositories

- **Live Demo:** `YOUR_DEPLOYED_CLIENT_URL`
- **Client Repository:** `https://github.com/faiyaz-10/MentorLagbe-Client.git`
- **Server Repository:** `YOUR_SERVER_REPOSITORY_URL`

## Screenshots

No screenshot images are committed yet. Recommended captures under `../docs/screenshots/`: `landing-page.png`, `browse-tuitions.png`, `tuition-details.png`, `student-dashboard.png`, `tutor-dashboard.png`, `admin-dashboard.png`, and `pricing-page.png`.

---

## Key Features

- **Public pages:** Responsive landing page (hero search, featured live tuitions, How It Works, subject tiles, Why MentorLagbe section, pricing preview, platform highlights, illustrative workflow section, CTA panel, and footer), Browse Tuitions, Tuition Details, How It Works, and Pricing pages.
- **Server-side search, filtering & pagination (`/tuitions`):** Debounced keyword search (title and subject), subject, class level, and Online/Offline mode filters, clear-all-filters reset, result range display, and numbered server-side pagination (`9` items per page).
- **Tuition details (`/tuitions/[id]`):** Listing banner, fee/schedule/mode breakdown, tutor profile summary (public fields only), application modal for students, bookmark toggle, and student reviews & ratings section with interactive 1–5 star picker and character counter (`10–1000` characters).
- **Role-based authentication:** BetterAuth email/password sign-up (`Student` or `Tutor` only — never `Admin`) and sign-in with inline validation, password visibility toggle, open-redirect protection, and persistent sessions.
- **Student dashboard (`/dashboard/student`):** Overview stats (total, pending, accepted, rejected applications, and current plan), My Applications (with pending cancellation and **Review** link for accepted applications), Saved Tuitions (free limit: `5`, Pro: unlimited), and Profile settings.
- **Tutor dashboard (`/dashboard/tutor`):** Overview stats, Post a Tuition form (validated, ImgBB upload with progress bar; free limit: `2` listings, Pro: unlimited), My Tuitions (edit, active/closed toggle, delete), Applicants management (filter, accept/reject pending applications), and Profile settings.
- **Admin dashboard (`/dashboard/admin`):** Platform-wide stats (users, tutors, pending/approved tuitions, verified Stripe revenue), User Management (search and role changes with self-change disabled), Tuition Moderation (filter queue, approve/reject listings), Transactions (search/filter/sort + safe CSV export), and Profile settings.
- **Stripe Pro subscription UI (`/pricing`, `/payment/success`, `/payment/cancel`):** Student Pro (`$10/mo`) and Tutor Pro (`$15/mo`) hosted Checkout redirect, duplicate-click prevention, server-verified success receipt with automatic polling while Stripe confirms, and clean cancellation page.
- **Global dark/light theme:** `next-themes` with `system` default, persistent toggle in both the public navbar and dashboard topbar.
- **Image upload:** Multipart file upload via backend ImgBB proxy with MIME/size validation (`JPG`, `PNG`, `WEBP`, `GIF`, max `8MB`), preview, live `XMLHttpRequest` progress bar, and optional URL fallback on profile settings.
- **Loading, errors & notifications:** Route-level `loading.tsx` skeletons, custom `not-found.tsx`, `error.tsx`, `global-error.tsx`, `dashboard/error.tsx`, Sonner toast notifications, and Framer Motion transitions respecting `prefers-reduced-motion`.

---

## Technology Stack

| Category | Package / Tool | Version |
| --- | --- | --- |
| Framework | `next` (App Router, Turbopack) | `16.5.1` |
| UI Runtime | `react` / `react-dom` | `19.3.1` |
| Language | `typescript` | `^5.9.3` |
| Auth Client | `better-auth` (`better-auth/react`, `jwtClient`, `inferAdditionalFields`) | `^1.7.30` |
| Motion | `framer-motion` | `^14.14.0` |
| Icons | `lucide-react`, `react-icons` | `^1.90.0`, `^5.7.0` |
| Theme | `next-themes` | `^0.4.4` |
| Notifications | `sonner` | `^1.7.1` |
| Styling | Custom CSS design system (`src/app/globals.css`) with `Sora` & `Plus Jakarta Sans` | — |

**Node.js requirement:** `>=20.19.0` (see `package.json` `engines`).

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
    │   ├── loading.tsx
    │   ├── error.tsx
    │   ├── global-error.tsx
    │   ├── not-found.tsx
    │   ├── page.tsx                              # Landing page
    │   ├── how-it-works/
    │   ├── pricing/
    │   ├── sign-in/
    │   ├── sign-up/
    │   ├── payment/
    │   │   ├── success/
    │   │   └── cancel/
    │   ├── tuitions/
    │   │   ├── page.tsx                          # Browse, search, filter & paginate
    │   │   └── [id]/page.tsx                     # Details, apply, bookmark & reviews
    │   └── dashboard/
    │       ├── layout.tsx
    │       ├── page.tsx                          # Role redirect
    │       ├── loading.tsx
    │       ├── error.tsx
    │       ├── profile/
    │       ├── student/
    │       │   ├── page.tsx
    │       │   ├── my-applications/
    │       │   ├── saved/
    │       │   └── saved-tuitions/
    │       ├── tutor/
    │       │   ├── page.tsx
    │       │   ├── post-tuition/
    │       │   ├── my-tuitions/
    │       │   └── applicants/
    │       └── admin/
    │           ├── page.tsx
    │           ├── users/
    │           ├── tuitions/
    │           └── transactions/
    ├── components/
    │   ├── brand.tsx
    │   ├── dashboard-shell.tsx
    │   ├── empty-state.tsx
    │   ├── footer.tsx
    │   ├── navbar.tsx
    │   ├── reveal.tsx
    │   ├── scroll-progress.tsx
    │   ├── section-heading.tsx
    │   ├── site-frame.tsx
    │   ├── skeleton.tsx
    │   ├── stat-card.tsx
    │   ├── status-badge.tsx
    │   ├── theme-provider.tsx
    │   ├── theme-toggle.tsx
    │   ├── tuition-card.tsx
    │   ├── tuition-form.tsx
    │   └── upload-field.tsx
    └── lib/
        ├── api.ts                                # Authenticated API client & helpers
        ├── auth-client.ts                        # BetterAuth React client
        └── types.ts                              # Shared TypeScript types
```

---

## Installation & Setup

```bash
git clone https://github.com/faiyaz-10/MentorLagbe-Client.git
cd client
npm install
```

Copy the environment template:

```bash
# macOS / Linux
cp .env.example .env.local

# Windows (PowerShell)
Copy-Item .env.example .env.local
```

---

## Environment Variables

Configure these variables in `client/.env.local` (never commit `.env.local`):

```env
# Public browser configuration (safe to expose — never put secrets here).
NEXT_PUBLIC_API_URL=http://localhost:5000
NEXT_PUBLIC_BETTER_AUTH_URL=http://localhost:5000
NEXT_PUBLIC_SITE_URL=http://localhost:3000

# Optional: only needed if you add Stripe Elements / client-side Stripe.js.
# Hosted Stripe Checkout only requires STRIPE_SECRET_KEY on the backend.
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=
```

| Variable | Required | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_API_URL` | Yes | Base URL of the Express backend API (without trailing `/api`). |
| `NEXT_PUBLIC_BETTER_AUTH_URL` | Yes | Base URL of the backend BetterAuth server (falls back to `NEXT_PUBLIC_API_URL`). |
| `NEXT_PUBLIC_SITE_URL` | Yes | Public origin of this Next.js app (used for metadata). |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | No | Optional Stripe publishable key (`pk_test_` / `pk_live_`). Hosted Checkout works without it. |

**Security rule:** Every variable starting with `NEXT_PUBLIC_` is bundled into client-side JavaScript. Never place `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `MONGODB_URI`, `BETTER_AUTH_SECRET`, or `IMGBB_API_KEY` in `client/.env.local`.

---

## Running Locally

1. Start MongoDB (local or Atlas) and start the MentorLagbe backend server on `http://localhost:5000`.
2. Ensure `client/.env.local` points to `http://localhost:5000`.
3. Run the Next.js development server:

```bash
npm run dev
```

4. Open `http://localhost:3000` in your browser.

---

## Authentication & User Roles

Authentication is powered by BetterAuth (`src/lib/auth-client.ts`):

- **Session cookies** (`credentials: "include"`) persist sign-in across reloads.
- **Bearer JWTs** are requested on demand via `authClient.token()` inside `src/lib/api.ts` and sent in `Authorization: Bearer <token>` on protected Express API calls — tokens are not stored in `localStorage` or `sessionStorage`.
- **Sign-up (`/sign-up`):** Users choose **Student** or **Tutor** (`Admin` is never publicly selectable). New accounts start on the `free` plan.
- **Sign-in (`/sign-in`):** Redirects each user to their role dashboard (`/dashboard/student`, `/dashboard/tutor`, or `/dashboard/admin`), or a safe relative `?redirect=` path validated by `safeRedirectPath()`.
- **Role protection:** `DashboardShell` redirects unauthenticated users to `/sign-in` and redirects wrong-role visitors to their own workspace. All authorization is also strictly enforced by the backend API.

---

## Payment Integration (Stripe)

The pricing page (`/pricing`) uses **Stripe-hosted Checkout**:

1. The authenticated user selects their role tab and clicks **Upgrade to Pro**.
2. The client calls `POST /api/payments/checkout` with `{ targetRole }`. The backend determines the exact price (`$10` USD Student / `$15` USD Tutor) solely from the user's server-side role.
3. The browser redirects to the returned Stripe Checkout URL.
4. On return to `/payment/success?session_id=...`, the page calls `POST /api/payments/verify`, polls up to 5 times if Stripe confirmation is still settling, displays the verified receipt, and refreshes the BetterAuth session.
5. On cancellation (`/payment/cancel`), the account remains unchanged.

No client-side code can grant Pro access on its own.

---

## Image Upload (ImgBB)

`src/components/upload-field.tsx` handles image uploads for `/dashboard/profile` and `/dashboard/tutor/post-tuition`:

- Validates MIME type (`JPG`, `PNG`, `WEBP`, `GIF`) and max file size (`8MB`) before upload.
- Posts `multipart/form-data` (field name `image`) via `XMLHttpRequest` to `POST /api/uploads/image` with live progress tracking.
- The ImgBB API key stays exclusively on the backend (`IMGBB_API_KEY`).
- `/dashboard/profile` additionally allows pasting a valid HTTP/HTTPS image URL if `IMGBB_API_KEY` is not yet configured.

---

## State Management & Component Architecture

- **Auth & session state:** Managed by BetterAuth's `authClient.useSession()` hook (no separate Redux/Zustand store or duplicated auth context).
- **Server data:** Fetched per page via `apiFetch()` / `publicFetch()` in `src/lib/api.ts` with `cache: "no-store"`, local React state (`useState`/`useEffect`), skeleton loaders, and Sonner error/success notifications.
- **Shared primitives:** Reusable components under `src/components/` (`Navbar`, `Footer`, `DashboardShell`, `TuitionCard`, `TuitionForm`, `UploadField`, `StatCard`, `StatusBadge`, `EmptyState`, `Skeleton*`, `ThemeToggle`, `Reveal`, `ScrollProgress`).
- **Theme state:** Managed globally via `next-themes` (`attribute="class"`, `defaultTheme="system"`, `enableSystem`).

## Available Scripts

| Script | Command | Description |
| --- | --- | --- |
| `dev` | `npm run dev` | Start Next.js development server. |
| `build` | `npm run build` | Create an optimized production build. |
| `start` | `npm run start` | Serve the production build. |
| `typecheck` | `npm run typecheck` | Run TypeScript type checking (`tsc --noEmit`). |

---

## Deployment (Vercel)

1. Import the `client` repository into Vercel.
2. Leave the framework preset as **Next.js** (build command: `npm run build`).
3. Configure **Environment Variables** in Vercel:
   - `NEXT_PUBLIC_API_URL` = `https://your-backend-domain.com`
   - `NEXT_PUBLIC_BETTER_AUTH_URL` = `https://your-backend-domain.com`
   - `NEXT_PUBLIC_SITE_URL` = `https://your-frontend-domain.vercel.app`
4. Add your exact Vercel URL (`https://your-frontend-domain.vercel.app`) to `FRONTEND_URL` on the backend so CORS and BetterAuth `trustedOrigins` allow requests and cross-origin cookies (`SameSite=None; Secure`).
5. Never add `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `MONGODB_URI`, `BETTER_AUTH_SECRET`, or `IMGBB_API_KEY` to Vercel frontend env vars.

---

## Troubleshooting

- **API calls fail / CORS error:** Confirm the backend is running, `NEXT_PUBLIC_API_URL` matches the backend origin, and the frontend origin is included in backend `FRONTEND_URL` (comma-separated if multiple).
- **"Your session is not ready or has expired":** Ensure `NEXT_PUBLIC_BETTER_AUTH_URL` matches `BETTER_AUTH_URL` on the server, and in production verify both origins use HTTPS so `SameSite=None; Secure` cookies are sent.
- **Image upload fails with `503`:** Set `IMGBB_API_KEY` in the **backend** `server/.env` and restart the server.
- **Checkout fails with `503`:** Set `STRIPE_SECRET_KEY` in the **backend** `server/.env` and restart the server.
- **Build or TypeScript check fails:** Run `npm run typecheck` and `npm run build` after `npm install` to check for missing packages or mismatched types.
