# wannabeflatmate

A free, mobile-first Bangalore flatmate & room listing app built for techies and freshers moving to Bengaluru — zero brokers, instant publishing, and built to share on X and WhatsApp.

Built by [@0xSumit_](https://x.com/0xSumit_).

> **Safety reminder displayed on every listing & create form:**
> *"We don't verify listings. Never send token money before visiting the place."*

---

## Highlights

- **Two clear listing flows**:
  - **I have a room/flat (`OFFERING`)**: Upload up to **3 room photos** (UploadThing), set rent/deposit, room type, gender preference, move-in date, and lifestyle tags.
  - **I need a room/flatmate (`SEEKING`)**: Room photo upload is hidden; cards render **details only** on the feed (budget, description, locality, preferences, and tags), and seekers can optionally attach **Instagram, LinkedIn, or X** profiles for trust checks.
- **Public Bangalore Feed (`/`)**: Browse without login. Filter by intent (`All` / `Have room` / `Need room`), 30+ Bangalore localities (searchable combobox), text search, monthly budget range, room type (`Private` / `Shared`), gender preference, move-in date, and URL-backed pagination (`12` per page).
- **Login-Gated Contact & Social Reveal**: WhatsApp numbers, Telegram handles, and linked seeker social profiles (`Instagram`, `LinkedIn`, `X`) are revealed **only after Google sign-in** (and hidden once a listing is marked `FILLED`).
- **Instant Live Publishing & Guardrails**:
  - Listings go live immediately with no pre-approval queue.
  - Max **`3`** active listings per user and max **`5`** new listings per user per 24 hours.
  - Full client + server Zod validation (including official-domain normalization for Instagram, LinkedIn `/in/`, and X handles).
- **Report-Based Moderation (`/admin`)**:
  - Signed-in users can submit 1 unique report per listing.
  - Reaching **`3`** unique reports automatically hides the listing (`HIDDEN`) until reviewed.
  - Admins (promoted via `ADMIN_EMAILS` / `UserRole.ADMIN`) can **Restore**, **Delete**, **Ban**, or **Unban** users.
- **Growth & SEO**:
  - Auto-generated `1200×630` Open Graph preview images via `next/og` `ImageResponse` for `/` and every `/listing/[id]` (matching the white & `#0000ff` brand palette).
  - One-tap **Copy link**, **Share on X** (prefilled tweet), and **Share on WhatsApp**.
  - Dynamic `/sitemap.xml`, `/robots.txt`, canonical URLs, and Twitter Summary Large Image metadata.
- **Distinctive Minimal UI**:
  - Crisp light-only **white (`#ffffff`) and electric blue (`#0000ff`)** theme paired with `GeistSerifTriangle` typography.
  - Canvas-rendered, animated **56-building Bangalore ASCII skyline** in the hero and footer (pre-rendered glyph atlas, intersection-paused, and `prefers-reduced-motion` aware).
  - Built on **shadcn/ui** primitives with route-transition, feed-filter, and image-loading skeleton screens plus custom `error.tsx` / `not-found.tsx` boundaries.

---

## Routes

| Route | Access | Purpose |
| --- | --- | --- |
| `/` | Public | Hero + live Bangalore feed with filters, search, and pagination |
| `/listing/[id]` | Public | Listing details, photos (offers), login-gated contact/social reveal, share & report |
| `/new` | Signed-in | Create a listing (`OFFERING` with photos or `SEEKING` with optional socials) |
| `/my-listings` | Signed-in | View, edit, mark `FILLED`/`ACTIVE`, or delete your own listings |
| `/my-listings/[id]/edit` | Owner | Edit an existing listing |
| `/admin` | Admin only | Review reported/hidden listings, restore/delete posts, ban/unban users |
| `/opengraph-image` | Public | Dynamic `1200×630` OG card for the homepage |
| `/listing/[id]/opengraph-image` | Public | Dynamic `1200×630` OG card for each active/filled listing |
| `/sitemap.xml` | Public | Dynamic XML sitemap of active listings |
| `/robots.txt` | Public | Crawler rules (disallows `/admin`, `/my-listings`, `/new`, `/api/`, `/auth/`) |

---

## Tech Stack

- **Framework**: Next.js `16.5.1` (App Router, Turbopack, `cacheComponents`, `partialPrefetching`) + React `19.3.1` + TypeScript `5` (strict)
- **Styling & UI**: Tailwind CSS `4` + [shadcn/ui](https://ui.shadcn.com/) + `lucide-react` + `GeistSerifTriangle` / `Geist Mono`
- **Database & ORM**: PostgreSQL (Prisma Postgres) + Prisma ORM `7.10.1` (`@prisma/adapter-pg`)
- **Authentication**: Auth.js (`next-auth@5.0.0-beta.32`, Google OAuth only)
- **File Uploads**: UploadThing `7.7.4` (`maxFileSize: 4MB`, `maxFileCount: 3`, server-authenticated middleware)
- **Validation & Forms**: Zod `4.6.7` + React Hook Form `7.93.0`
- **Deployment Target**: Vercel

---

## Local Setup

### 1. Prerequisites

- **Node.js** `20+` (tested on Node `22`)
- **pnpm** (`10+` / `11+`)
- A **PostgreSQL** database (e.g. [Prisma Postgres](https://www.prisma.io/postgres))
- **Google Cloud OAuth** 2.0 credentials
- **UploadThing** v7 API token (optional locally if you skip room photo uploads)

### 2. Install Dependencies

```bash
pnpm install
```

### 3. Configure Environment Variables

Copy `.env.example` to `.env` (or `.env.local`) and fill in your credentials:

```bash
cp .env.example .env
```

| Variable | Required | Description |
| --- | --- | --- |
| `DATABASE_URL` | Yes | PostgreSQL connection URL (`postgresql://...` or `prisma+postgres://...`) |
| `DIRECT_URL` | Optional | Direct TCP connection URL for Prisma CLI migrations if `DATABASE_URL` uses `prisma+postgres://` |
| `AUTH_SECRET` | Yes | Random 32+ char secret (`npx auth secret` or `openssl rand -base64 32`) |
| `AUTH_GOOGLE_ID` | Yes | Google OAuth 2.0 Client ID |
| `AUTH_GOOGLE_SECRET` | Yes | Google OAuth 2.0 Client Secret |
| `AUTH_TRUST_HOST` | Local | Set `"true"` for local development / reverse proxies |
| `UPLOADTHING_TOKEN` | Optional | UploadThing v7 token (required to upload room photos) |
| `NEXT_PUBLIC_APP_URL` | Yes | Canonical base URL with no trailing slash (e.g. `http://localhost:3000`) |
| `ADMIN_EMAILS` | Optional | Comma-separated Google emails promoted to `ADMIN` on sign-in |

#### Google OAuth Redirect URI (Local)

In **Google Cloud Console → APIs & Services → Credentials → OAuth 2.0 Client IDs**:
- **Authorized JavaScript origins**: `http://localhost:3000`
- **Authorized redirect URIs**: `http://localhost:3000/api/auth/callback/google`

### 4. Generate Client & Apply Migrations

```bash
pnpm run db:generate
pnpm run db:migrate
```

*(Optional local testing only)* If you ever want sample listings locally to test filters, pagination, and `/admin` moderation, an idempotent seed script is available:

```bash
pnpm run db:seed
```

It is never run automatically on build or deploy.

### 5. Run the Dev Server

```bash
pnpm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### 6. Scripts & Verification

```bash
pnpm run typecheck     # next typegen && tsc --noEmit
pnpm run lint          # eslint
pnpm run build         # prisma generate && next build
pnpm run db:deploy     # Apply committed migrations in production
pnpm run db:studio     # Inspect database in Prisma Studio
```

---

## Deploying to Vercel

1. Push your repository to GitHub and import it at [vercel.com/new](https://vercel.com/new) (Vercel detects `pnpm` automatically via `packageManager`).
2. Add all environment variables in **Project Settings → Environment Variables** (`DATABASE_URL`, optional `DIRECT_URL`, `AUTH_SECRET`, `AUTH_GOOGLE_ID`, `AUTH_GOOGLE_SECRET`, `UPLOADTHING_TOKEN`, `NEXT_PUBLIC_APP_URL`, `ADMIN_EMAILS`).
   - If `NEXT_PUBLIC_APP_URL` is omitted, `src/lib/env.ts` falls back to `VERCEL_PROJECT_PRODUCTION_URL` / `VERCEL_URL`.
3. Update **Google Cloud Console** with your production domain:
   - Authorized JavaScript origin: `https://your-domain.vercel.app`
   - Authorized redirect URI: `https://your-domain.vercel.app/api/auth/callback/google`
4. Apply database migrations against production:
   ```bash
   pnpm run db:deploy
   ```
   (Or set the Vercel Build Command to `prisma generate && pnpm run db:deploy && next build`.)
5. Smoke-check after deploy:
   - `/` loads cleanly with the animated `#0000ff` ASCII skyline
   - `/opengraph-image` returns a `1200×630` PNG card
   - `/listing/<id>/opengraph-image` returns a listing-specific OG card
   - `/sitemap.xml` and `/robots.txt` return valid responses

---

## Project Structure

```text
prisma/
  schema.prisma           # PostgreSQL schema (User, Account, Session, Listing, Report)
  migrations/             # Committed Prisma migrations
  seed.ts                 # Optional idempotent sample data script for local testing
prisma7.config.ts         # Prisma 7 datasource, migrations, and seed configuration
src/
  actions/                # Server Actions (auth, listing CRUD, report, admin moderation)
  app/                    # App Router pages, API routes, loading/error/404, OG images, sitemap, robots
  components/             # shadcn/ui primitives, forms, cards, ASCII skyline, navigation skeletons
  lib/                    # Auth helpers, Prisma client, Zod validations, queries, SEO & formatting
  proxy.ts                # Auth/ban protection middleware for /new, /my-listings, and /admin
  types/                  # Shared strict TypeScript types & NextAuth session augmentation
```

---

## License

Built for free community use in Bangalore by [@0xSumit_](https://x.com/0xSumit_).
