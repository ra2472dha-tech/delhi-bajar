# Delhi Bajar — Satta King Live Result & Monthly Chart Portal

A Next.js 15 + React web portal for **Delhi Bajar** featuring a live daily result board, combined monthly chart (`DLBZ`, `DSWR`, `FRBD`, `GZBD`, `GALI`), individual game yearly/monthly record charts, built-in Admin Panel, and Google Search SEO support (`sitemap.xml`, `robots.txt`, JSON-LD, meta tags).

## Quick Start (Local)

1. Install dependencies:
   ```bash
   pnpm install
   ```
2. Start development server:
   ```bash
   pnpm dev
   ```
   Or build & run production server:
   ```bash
   pnpm build
   pnpm start
   ```
3. Open:
   - Public Website: `http://localhost:3000`
   - Monthly Chart: `http://localhost:3000/chart`
   - Delhi Bajar Record Chart: `http://localhost:3000/delhi-bazar/satta-result-chart/db`
   - Admin Panel: `http://localhost:3000/admin` (default password: `admin123`)

## Google Search SEO Setup

1. Deploy the app to a public domain (for example, on Vercel).
2. Open **Admin Panel -> Google SEO & Settings** (or set `NEXT_PUBLIC_SITE_URL` in `.env.local`) and update your live domain (e.g. `https://delhibajar.com`).
3. Verify your domain on **Google Search Console** (`https://search.google.com/search-console`), paste the verification code in **Admin Panel -> Google SEO & Settings**, and submit `/sitemap.xml`.

## Database Mode

- **Local Development**: Automatically stores data in `data/db.json`.
- **Production / Serverless (Vercel)**: Create a free Supabase project, run `supabase/schema.sql`, and set `NEXT_PUBLIC_SUPABASE_URL` + `SUPABASE_SERVICE_ROLE_KEY` in environment variables.
