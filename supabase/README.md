# Supabase setup

## Connect the app

Add these variables to the Vercel project (Production and Preview as needed):

- `NEXT_PUBLIC_SUPABASE_URL`: the project URL.
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`: the publishable key.
- `SUPABASE_SERVICE_ROLE_KEY`: the server-only service role key. Keep it private and do not add the `NEXT_PUBLIC_` prefix.
- `AUTH_SESSION_SECRET`: optional, at least 32 random characters. If omitted, the server-only Supabase key signs the app session cookie.

After changing Vercel variables, redeploy the project.

## Apply database migrations

Run the SQL files in order from the Supabase Dashboard SQL Editor:

1. `migrations/202612190001_create_user_profiles.sql`
2. `migrations/202612200001_profile_access_fields.sql`
3. `migrations/202612200002_grant_server_profile_access.sql`
4. `migrations/202612260001_avoid_consuming_profile_ids_on_login.sql`

The first migration creates a profile automatically whenever Supabase Auth creates a user. The second adds profile fields and persistent course enrollments. The third grants the server role the table privileges required by the app.

The fourth updates existing profiles before attempting to insert new profiles. Logging in no longer consumes a new user ID. Existing IDs are preserved. Identity sequences can still have gaps after failed inserts or deleted accounts.

## First admin account

Create and sign in to the account that should own the admin area. Then run this in the SQL Editor, replacing the email with that account's email:

```sql
update public.profiles
set role_id = 2, admin_role = 'owner'
where lower(email) = lower('owner@example.com');
```

## Email confirmation

This app creates accounts through Supabase Auth and confirms them immediately so the current sign-up flow can sign in right away. If production should require email verification, the sign-up UI and confirmation callback need to be changed before switching that policy on.

## Node.js version

Use Node.js 22 or newer. Current Supabase packages in the lockfile require Node.js 22; `package.json` now declares that minimum so Vercel selects a compatible runtime.
