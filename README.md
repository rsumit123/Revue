
# Revue (Web) — Next.js + Supabase

A minimal Instagram/TikTok‑style **vertical video scroller** with:
- Email/password **Login/Signup** (Supabase Auth)
- **Upload** videos to Supabase Storage
- **Folders** (collections) to group videos
- **Filter** feed by a single folder or view **All**
- Arrow **↑/↓** to navigate, **Space** to play/pause
- Clean Next.js 14 + TypeScript client components

> Roadmap: RN/Android app can reuse Supabase schema and most client logic via `@supabase/supabase-js`.

---

## 1) Stack

- **Frontend**: Next.js (App Router) + TypeScript
- **Backend**: Supabase (Auth, Postgres, RLS, Storage)
- **DB**: Tables `videos`, `folders`
- **Hosting**: Vercel (frontend) + Supabase (backend) — or both on your infra

## 2) Quick Start

### Create Supabase project
1. Go to Supabase, create a new project.
2. In **Storage**, create a bucket named **`videos`** (public).
3. Open **SQL Editor**, paste and run [`supabase.sql`](./supabase.sql) to create tables + RLS.
4. In **Authentication → Providers**, enable Email with password.

### Configure the webapp
```bash
git clone <your-repo> insta-scroll-starter
cd insta-scroll-starter
cp .env.example .env.local
# fill NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY
npm i
npm run dev
```

Open http://localhost:3000

- **/auth** → signup / login
- **/upload** → upload a video + pick/create a folder
- **/** → scroll feed, filter by folder (All or specific)

## 3) Notes & Decisions

- **Public feed**: anyone can view videos (RLS `select true`). Toggle to private by changing the policy.
- **Infinite loop**: feed wraps around; **Down** = next, **Up** = previous.
- **Files**: we store `storage_path` + `public_url`. If you switch to private buckets, create a signed URL per request instead.
- **Folders**: videos can have `folder_id = null` (appear in **All** view).

## 4) Android / React Native Plan

- Keep Supabase schema as‑is.
- Use `@supabase/supabase-js` in React Native (Expo recommended).
- Implement the same routes:
  - Auth screen
  - Upload (pick from device & upload to `videos` bucket)
  - Feed with vertical pager (e.g., `react-native-pager-view` or flatlist with `pagingEnabled`)
  - Folder picker

## 5) Common Customizations

- **Likes/Comments**: add `likes` table, `comments` table with RLS and client components.
- **Per‑user privacy**: make `videos` `select` policy `(auth.uid() = user_id)` and add a public discovery toggle.
- **FFmpeg thumbnails**: store poster images; show as placeholder before the video buffers.
- **Moderation**: add serverless functions (Edge) to scan video MIME/size & queue moderation.

## 6) Project Scripts

- `npm run dev` – local dev
- `npm run build && npm start` – production

## 7) Deploy

- **Vercel** → Import repo; add `.env` with Supabase URL/Anon Key.
- **Supabase** → Production project with the same schema; copy Storage.
- Set **CORS** (Storage) to allow your Vercel origin.

## 8) Schema Overview

```sql
-- videos
id uuid pk, user_id uuid, folder_id uuid?, title text, storage_path text, public_url text, created_at timestamptz
-- folders
id uuid pk, user_id uuid, name text, created_at timestamptz
```

## 9) Troubleshooting

- **I get 401 on upload**: Ensure you are logged in and RLS insert policy exists. Bucket must be public (or use signed URLs).
- **Cannot see videos**: Storage object is uploaded? `public_url` set? If private bucket, use `createSignedUrl` on read.
- **RLS not applying owner ID**: Make sure triggers that set `auth.uid()` to `user_id` exist (see SQL).

---

MIT © You
