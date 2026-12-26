-- Profile fields and course access used by the Vercel-backed account system.
begin;

alter table public.profiles
  add column if not exists admin_role text,
  add column if not exists avatar text;

alter table public.profiles
  drop constraint if exists profiles_admin_role_check,
  add constraint profiles_admin_role_check check (admin_role is null or admin_role in ('owner', 'editor', 'support')),
  drop constraint if exists profiles_avatar_check,
  add constraint profiles_avatar_check check (avatar is null or avatar in ('blue', 'violet', 'green', 'amber'));

create table if not exists public.enrollments (
  user_id uuid not null references auth.users (id) on delete cascade,
  course_slug text not null,
  expires_at timestamptz not null,
  created_at timestamptz not null default now(),
  primary key (user_id, course_slug),
  constraint enrollments_course_slug_length_check check (char_length(course_slug) between 1 and 120)
);

create index if not exists enrollments_course_slug_idx on public.enrollments (course_slug);
alter table public.enrollments enable row level security;
revoke all on table public.enrollments from anon, authenticated;
grant select on table public.enrollments to authenticated;
create policy "Users can read their own enrollments and admins can read all"
  on public.enrollments for select to authenticated
  using ((select auth.uid()) = user_id or (select private.is_app_admin()));

commit;
