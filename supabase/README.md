# Supabase setup

## User profiles

Run the migration in `migrations/202612190001_create_user_profiles.sql` from the Supabase Dashboard SQL Editor.

## Disable email confirmation for development

For the hosted Supabase project, open **Authentication → Sign In / Providers → Email** and turn **Confirm email** off. This lets email/password signups create a session without sending a confirmation email. Supabase hosted projects have confirmation enabled by default; this setting is managed in the Auth dashboard and is not changed by the SQL migration.

The current app authentication still uses `TestData/users.json`; it does not call Supabase Auth yet. When signup is connected to Supabase Auth, keep **Confirm email** off for development so test signups do not use the project's limited confirmation-email quota. The profile migration sets new profiles to `active` independently of `email_confirmed_at`; `status` is reserved for account access state (`active` or `suspended`).

Before opening the system to real users, review the confirmation setting and enable email verification if required by the production signup policy.
