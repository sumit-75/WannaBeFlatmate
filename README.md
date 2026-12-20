# wannabeflatmate

A free, mobile-first Bangalore flatmate & room listing board — built for techies and freshers moving to Bengaluru, with zero brokers and instant social sharing on X and WhatsApp.

Built by [@sumitxcode](https://x.com/sumitxcode).

---

## Features

- **Two clear listing intents**:
  - **I have a room/flat** (`OFFERING`)
  - **I need a room/flatmate** (`SEEKING`)
- **Public Bangalore Feed (`/`)**: Filter by intent, Bangalore locality, monthly budget range, room type (`Private` / `Shared`), gender preference, move-in date, search by area, and URL-backed pagination (`12` listings per page).
- **Google OAuth Only (Auth.js v5)**: Browse freely without signing in; sign in with Google via dialog to post listings, reveal WhatsApp/Telegram contacts, report listings, or manage your posts.
- **Instant Live Publishing (`/new`)**: Create listings with React Hook Form + Zod validation (client & server), Bangalore locality autocomplete, lifestyle tags, and up to **3 photos** via UploadThing.
- **Abuse Guardrails & Moderation (`/admin`)**:
  - Max `3` active listings per user and max `5` new listings per user per 24 hours.
  - Logged-in users can submit 1 unique report per listing; reaching `3` unique reports auto-sets status to `HIDDEN`.
  - Admin moderation dashboard (`/admin`, gated by `ADMIN_EMAILS` / `UserRole.ADMIN`) to **Restore listing**, **Delete listing**, or **Ban / Unban user**.
- **Owner Dashboard (`/my-listings` & `/my-listings/[id]/edit`)**: Edit details, toggle `ACTIVE` / `FILLED` (dropping filled listings from the public feed), or delete listings.
- **Growth & SEO**:
  - Auto-generated Open Graph images (`1200x630` PNG via `next/og` `ImageResponse`) for `/` and every `/listing/[id]`.
  - One-click **Copy link**, **Share on X** (prefilled tweet), and **Share on WhatsApp**.
  - Dynamic `/sitemap.xml` and `/robots.txt`, plus canonical URLs and Twitter Summary Large Image cards.
- **Accessible & Responsive UI**: shadcn/ui primitives, light/dark/system theme switcher, route loading skeletons, custom `error.tsx` / `not-found.tsx` pages, skip-to-content navigation, and reduced-motion support.

---

## Tech Stack

- **Framework**: Next.js 16.5 (App Router, `cacheComponents`, TypeScript strict mode)
- **Styling & UI**: Tailwind CSS v4 + [shadcn/ui](https://ui.shadcn.com/)
- **Database & ORM**: PostgreSQL (Prisma Postgres) + Prisma ORM 7 (`@prisma/adapter-pg`)
- **Auth**: Auth.js (`next-auth@5.0.0-beta.32`, Google provider)
- **Uploads**: UploadThing v7 (`maxFileSize: 4MB`, `maxFileCount: 3`)
- **Validation & Forms**: Zod v4 + React Hook Form v7
- **Deploy Target**: Vercel

---

## Local Setup

### 1. Prerequisites

- **Node.js** `20+` (tested on Node `22`)
- **pnpm** (`10+` / `11+`)
- A **PostgreSQL** database (e.g. [Prisma Postgres](https://www.prisma.io/postgres))
- **Google Cloud OAuth** client credentials
- **UploadThing** account (optional for local testing without photo uploads, required to upload images)

### 2. Install Dependencies

```bash
pnpm install
```

### 3. Configure Environment Variables

Copy `.env.example` to `.env` (or `.env.local`):

```bash
cp .env.example .env
```

Fill in the variables:

| Variable | Required | Description |
| --- | --- | --- |
| `DATABASE_URL` | Yes | PostgreSQL connection URL (`postgresql://...` or `prisma+postgres://...`) |
| `DIRECT_URL` | Optional | Direct TCP connection URL for Prisma CLI migrations if `DATABASE_URL` uses `prisma+postgres://` |
| `AUTH_SECRET` | Yes | Random 32+ char secret (`npx auth secret` or `openssl rand -base64 32`) |
| `AUTH_GOOGLE_ID` | Yes | Google OAuth 2.0 Client ID |
| `AUTH_GOOGLE_SECRET` | Yes | Google OAuth 2.0 Client Secret |
| `AUTH_TRUST_HOST` | Local | Set `"true"` for local development / proxies |
| `UPLOADTHING_TOKEN` | Optional | UploadThing v7 API token (listings still publish without photos if omitted) |
| `NEXT_PUBLIC_APP_URL` | Yes | Canonical base URL without trailing slash (e.g. `http://localhost:3000`) |
| `ADMIN_EMAILS` | Optional | Comma-separated Google emails promoted to `ADMIN` on sign-in |

#### Google OAuth Redirect URI (Local)
In **Google Cloud Console -> APIs & Services -> Credentials -> OAuth 2.0 Client IDs**:
- **Authorized JavaScript origins**: `http://localhost:3000`
- **Authorized redirect URIs**: `http://localhost:3000/api/auth/callback/google`

### 4. Apply Database Migrations & Seed Test Data

Generate the Prisma Client, apply migrations, and load 20 realistic Bangalore sample listings:

```bash
pnpm run db:generate
pnpm run db:migrate
pnpm run db:seed
```

The idempotent seed script ([`prisma/seed.ts`](prisma/seed.ts)) creates 8 sample accounts and 20 Bangalore listings across Koramangala, Indiranagar, HSR Layout, Whitefield, BTM Layout, Bellandur, Sarjapur Road, Electronic City, Jayanagar, Domlur, Marathahalli, JP Nagar, Brookefield, Hebbal, Kalyan Nagar, and Bannerghatta Road — including `18` `ACTIVE` listings (to test pagination), `1` `FILLED` demo (`seed_blr_18`), `1` reported listing at `2/3` reports (`seed_blr_19`), and `1` auto-hidden demo at `3/3` reports (`seed_blr_20`) for testing `/admin`.

You can run `pnpm run db:seed` safely multiple times without duplicating rows.

### 5. Run Locally

```bash
pnpm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### 6. Verification Commands

```bash
pnpm run typecheck
pnpm run lint
pnpm run build
```

---

## Deploying to Vercel

1. **Push your repository** to GitHub.
2. **Import the project in Vercel** ([vercel.com/new](https://vercel.com/new)) — Vercel detects `pnpm` automatically via `packageManager`.
3. **Configure Environment Variables** in **Vercel -> Project Settings -> Environment Variables** (for Production & Preview):
   - `DATABASE_URL` (and `DIRECT_URL` if using an Accelerate URL)
   - `AUTH_SECRET`
   - `AUTH_GOOGLE_ID`
   - `AUTH_GOOGLE_SECRET`
   - `UPLOADTHING_TOKEN`
   - `NEXT_PUBLIC_APP_URL` (your production domain, e.g. `https://wannabeflatmate.com` — falls back automatically to `VERCEL_PROJECT_PRODUCTION_URL` / `VERCEL_URL` when omitted)
   - `ADMIN_EMAILS` (your admin Google email)
4. **Update Google OAuth Credentials** in Google Cloud Console:
   - Add your live origin (`https://your-domain.vercel.app` or custom domain)
   - Add the callback URI (`https://your-domain.vercel.app/api/auth/callback/google`)
5. **Apply production migrations**:
   Run from a local terminal pointed at your production `DATABASE_URL` (or set Vercel Build Command to `prisma generate && pnpm run db:deploy && next build`):
   ```bash
   pnpm run db:deploy
   ```
6. **Verify live routes after deploy**:
   - `/opengraph-image` returns a `1200x630` PNG card
   - `/listing/<id>/opengraph-image` returns the listing-specific card
   - `/sitemap.xml` lists `/` and active `/listing/<id>` URLs
   - `/robots.txt` allows `/` and `/listing/` and disallows `/admin`, `/my-listings`, `/new`, `/api/`, `/auth/`

---

## Project Structure

```text
prisma/
  schema.prisma           # PostgreSQL schema (User, Account, Session, Listing, Report)
  migrations/             # Committed Prisma migrations
  seed.ts                 # Idempotent Bangalore seed script (20 listings + moderation fixtures)
prisma7.config.ts         # Prisma 7 datasource, migrations, and seed configuration
src/
  actions/                # Server Actions (auth, create/edit/delete/status/report, admin moderation)
  app/                    # Next.js App Router pages, loading/error/404 boundaries, OG images, sitemap, robots
  components/             # shadcn/ui components and feature UI modules
  lib/                    # Auth helpers, Prisma client, Zod validations, queries, SEO/format helpers
  types/                  # Strict TypeScript definitions and NextAuth session augmentations
```
