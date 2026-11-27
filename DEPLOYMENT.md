# Gani Hospital — Production Deployment Guide (Vercel + Supabase)

## 1. Supabase Setup (Database + Storage)

### A. Database (PostgreSQL)
1. Create a free project on [Supabase](https://supabase.com) (choose **Mumbai / South Asia (`ap-south-1`)** for fastest speed in Tamil Nadu).
2. Go to **Project Settings → Connect → Session Pooler** (or Transaction Pooler) and copy the PostgreSQL URI:
   `postgresql://postgres.[ref]:[password]@aws-0-ap-south-1.pooler.supabase.com:6543/postgres`
3. `payload.config.ts` automatically detects `postgres://` / `postgresql://` in `DATABASE_URI` and switches from SQLite to `@payloadcms/db-postgres`.

### B. Media Storage (Supabase Storage S3)
Vercel has an ephemeral filesystem, so admin photo uploads **must** be saved in Supabase Storage:
1. In Supabase Dashboard → **Storage**, create a bucket named **`media`** (Public or Private — Payload proxies `/api/media/file/...` securely either way).
2. Go to **Project Settings → Storage → S3 Access Keys** → click **New access key**.
3. Note your:
   - `S3_BUCKET`: `media`
   - `S3_ENDPOINT`: `https://<project-ref>.storage.supabase.co/storage/v1/s3`
   - `S3_REGION`: your project region (e.g., `ap-south-1`)
   - `S3_ACCESS_KEY_ID` & `S3_SECRET_ACCESS_KEY`
4. Keep uploaded photos under **4 MB** (compressed JPG/WebP under 500 KB recommended for fast mobile loading and Vercel serverless upload limits).

---

## 2. Push to GitHub & Deploy to Vercel
1. Initialize/commit your project (local `.env`, `*.db`, and `media/` are ignored via `.gitignore`) and push to a GitHub repository.
2. Open [Vercel](https://vercel.com) → **Add New Project** → import your GitHub repository.
3. Add these **Environment Variables** in Vercel Project Settings:
   - `PAYLOAD_SECRET` — strong random 32+ character string
   - `DATABASE_URI` — your Supabase PostgreSQL URI
   - `S3_BUCKET` — `media`
   - `S3_ENDPOINT` — `https://<project-ref>.storage.supabase.co/storage/v1/s3`
   - `S3_REGION` — `ap-south-1`
   - `S3_ACCESS_KEY_ID` — from Supabase S3 Access Keys
   - `S3_SECRET_ACCESS_KEY` — from Supabase S3 Access Keys
   - `NEXT_PUBLIC_SITE_URL` — `https://www.ganihospital.in` (or your `.vercel.app` URL initially)
   - `RESEND_API_KEY` *(optional)* — for appointment confirmation emails
4. Click **Deploy**.

---

## 3. Initial Production Setup
1. Visit `https://your-site.vercel.app/admin` and create your first Admin user.
2. Seed the initial 6 departments, 2 doctors, 12 services, 3 testimonials, 3 blog posts, Site Settings, and About Us Page defaults:
   ```bash
   curl -X POST https://your-site.vercel.app/api/seed \
     -H "x-seed-secret: YOUR_PAYLOAD_SECRET"
   ```
3. In the live Admin Panel (`/admin`), update:
   - **Settings → Site Settings**: phone, emergency phone, WhatsApp number, Google Maps link/embed, hero & building photos
   - **Content → About Us Page**: hospital story, mission, vision, milestones
   - **Hospital → Doctors**: real photos & profiles for Dr. Baseera Banu, Dr. Usman, and additional specialists

---

## 4. Custom Domain (`ganihospital.in`)
1. In Vercel → **Settings → Domains**, add `ganihospital.in` and `www.ganihospital.in`.
2. Update your domain registrar DNS records as shown by Vercel.
3. Update `NEXT_PUBLIC_SITE_URL` in Vercel to `https://www.ganihospital.in` and redeploy.
