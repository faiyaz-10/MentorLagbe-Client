# MentorLagbe Client

Next.js App Router frontend for MentorLagbe.

## Setup

```bash
cp .env.example .env.local
npm install
npm run dev
```

Open `http://localhost:3000`.

Required browser configuration:

```env
NEXT_PUBLIC_API_URL=http://localhost:5000
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

The client includes public landing/browse/pricing pages, BetterAuth sign-in/sign-up, authenticated student/tutor/admin dashboards, Stripe return pages, ImgBB upload forms, responsive layouts, Framer Motion animations, Sonner toasts and dark/light mode.

See the repository root `README.md` for the backend, authentication, database, Stripe, seed and deployment instructions.
