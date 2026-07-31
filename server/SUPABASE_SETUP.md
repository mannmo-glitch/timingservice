# Timing Service — Supabase backend setup

The Express API remains the only business-data entry point. Supabase provides PostgreSQL, Auth and public image Storage behind it.

## 1. Local secret file

Copy `supabase.env.example` to `.env.supabase.local` and set:

```env
DATABASE_URL="postgres://...pooler.supabase.com:5432/postgres"
SUPABASE_URL="https://YOUR_PROJECT_REF.supabase.co"
SUPABASE_PUBLISHABLE_KEY="..."
SUPABASE_SECRET_KEY="..."
SUPABASE_STORAGE_BUCKET="timing-public"
JWT_SECRET="a-long-random-server-secret"
SEED_ADMIN_EMAIL="admin@timingservice.hk"
SEED_ADMIN_PASSWORD="a-new-secure-admin-password"
```

Never put the database password or Supabase secret key in the website/admin frontend or commit them to Git.

Run Supabase commands with the separate secret file so the existing local `.env` remains available:

```bash
export DOTENV_CONFIG_PATH=.env.supabase.local
```

## 2. Create schema and security

```bash
npm run db:supabase:push
npm run db:supabase:setup
```

The setup enables RLS, removes direct `anon`/`authenticated` access to business tables, and creates the public image bucket.

## 3. Move current local data and images

```bash
npm run db:supabase:migrate-data
npm run db:supabase:sync-auth
```

The Auth sync creates/links the administrator. Viewer accounts are only linked when the same email already exists in Supabase Auth; create or invite those users deliberately before re-running the command.

## 4. Verify

```bash
npm run build
npm run dev
curl http://localhost:4180/api/health
```

The health response should report `"database":"supabase"` and `"storage":"supabase"`.
