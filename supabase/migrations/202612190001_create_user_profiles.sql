-- SI Tutor user profiles for Supabase Auth.
-- Passwords stay in Supabase Auth (auth.users.encrypted_password); never copy hashes
-- into this public profile table.

begin;

create schema if not exists private;
revoke all on schema private from public;
grant usage on schema private to authenticated;

create table if not exists public.app_roles (
  role_id smallint primary key,
  role_name text not null unique,
  description text not null default '',
  constraint app_roles_name_check check (role_name in ('student', 'admin'))
);

insert into public.app_roles (role_id, role_name, description)
values
  (1, 'student', 'Learner account'),
  (2, 'admin', 'SI Tutor staff account')
on conflict (role_id) do update
set role_name = excluded.role_name,
    description = excluded.description;

create table if not exists public.profiles (
  -- Starts at 1 and auto-increments. Identity values can have gaps after deletes or failed inserts.
  user_id bigint generated always as identity primary key,
  auth_user_id uuid not null unique references auth.users (id) on delete cascade,
  email text not null,
  first_name text not null default '',
  last_name text not null default '',
  role_id smallint not null default 1 references public.app_roles (role_id),
  status text not null default 'active',
  level text not null default 'Lifelong learner',
  country text not null default '',
  learning_goal text not null default '',
  interests text[] not null default '{}',
  email_confirmed_at timestamptz,
  last_sign_in_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint profiles_email_length_check check (char_length(email) <= 254),
  constraint profiles_name_length_check check (char_length(first_name) <= 60 and char_length(last_name) <= 60),
  constraint profiles_learning_goal_length_check check (char_length(learning_goal) <= 500),
  constraint profiles_status_check check (status in ('active', 'suspended')),
  constraint profiles_level_check check (level in ('High school', 'University', 'Lifelong learner'))
);

create unique index if not exists profiles_email_ci_unique
  on public.profiles (lower(email));

create index if not exists profiles_role_status_idx
  on public.profiles (role_id, status);

alter table public.app_roles enable row level security;
alter table public.profiles enable row level security;

revoke all on table public.app_roles from anon, authenticated;
grant select on table public.app_roles to authenticated;

revoke all on table public.profiles from anon, authenticated;
grant select on table public.profiles to authenticated;
grant update (first_name, last_name, level, country, learning_goal, interests)
  on table public.profiles to authenticated;

create policy "Authenticated users can read role names"
  on public.app_roles
  for select
  to authenticated
  using (true);

create or replace function private.is_app_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.profiles as p
    where p.auth_user_id = (select auth.uid())
      and p.role_id = 2
      and p.status = 'active'
  );
$$;

revoke all on function private.is_app_admin() from public;
grant execute on function private.is_app_admin() to authenticated;

create policy "Users can read their own profile and admins can read all profiles"
  on public.profiles
  for select
  to authenticated
  using ((select auth.uid()) = auth_user_id or (select private.is_app_admin()));

create policy "Users can update their own profile and admins can update profiles"
  on public.profiles
  for update
  to authenticated
  using ((select auth.uid()) = auth_user_id or (select private.is_app_admin()))
  with check ((select auth.uid()) = auth_user_id or (select private.is_app_admin()));

create or replace function private.set_profile_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

revoke all on function private.set_profile_updated_at() from public;

create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function private.set_profile_updated_at();

create or replace function private.sync_auth_user_profile()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  profile_level text;
  profile_interests text[] := '{}';
begin
  -- Existing Auth users retain their ID without advancing the identity sequence.
  update public.profiles
  set email = lower(coalesce(new.email, '')),
      email_confirmed_at = new.email_confirmed_at,
      last_sign_in_at = new.last_sign_in_at,
      updated_at = now()
  where auth_user_id = new.id;

  if found then
    return new;
  end if;

  profile_level := coalesce(nullif(new.raw_user_meta_data ->> 'level', ''), 'Lifelong learner');
  if profile_level not in ('High school', 'University', 'Lifelong learner') then
    profile_level := 'Lifelong learner';
  end if;

  if jsonb_typeof(new.raw_user_meta_data -> 'interests') = 'array' then
    select coalesce(array_agg(value), '{}')
      into profile_interests
      from jsonb_array_elements_text(new.raw_user_meta_data -> 'interests') as interest(value);
  end if;

  insert into public.profiles (
    auth_user_id,
    email,
    first_name,
    last_name,
    role_id,
    status,
    level,
    country,
    learning_goal,
    interests,
    email_confirmed_at,
    last_sign_in_at,
    created_at,
    updated_at
  ) values (
    new.id,
    lower(coalesce(new.email, '')),
    left(coalesce(nullif(new.raw_user_meta_data ->> 'firstName', ''), nullif(new.raw_user_meta_data ->> 'first_name', ''), ''), 60),
    left(coalesce(nullif(new.raw_user_meta_data ->> 'lastName', ''), nullif(new.raw_user_meta_data ->> 'last_name', ''), ''), 60),
    1,
    'active',
    profile_level,
    left(coalesce(new.raw_user_meta_data ->> 'country', ''), 100),
    left(coalesce(new.raw_user_meta_data ->> 'learningGoal', ''), 500),
    profile_interests,
    new.email_confirmed_at,
    new.last_sign_in_at,
    coalesce(new.created_at, now()),
    coalesce(new.updated_at, now())
  )
  on conflict (auth_user_id) do update
  set email = excluded.email,
      email_confirmed_at = excluded.email_confirmed_at,
      last_sign_in_at = excluded.last_sign_in_at,
      updated_at = now();

  return new;
end;
$$;

revoke all on function private.sync_auth_user_profile() from public;

-- Backfill Auth accounts that already exist before the trigger is installed.
insert into public.profiles (
  auth_user_id, email, first_name, last_name, role_id, status, level,
  country, learning_goal, interests, email_confirmed_at, last_sign_in_at, created_at, updated_at
)
select
  u.id,
  lower(u.email),
  left(coalesce(nullif(u.raw_user_meta_data ->> 'firstName', ''), nullif(u.raw_user_meta_data ->> 'first_name', ''), ''), 60),
  left(coalesce(nullif(u.raw_user_meta_data ->> 'lastName', ''), nullif(u.raw_user_meta_data ->> 'last_name', ''), ''), 60),
  1,
  'active',
  case
    when u.raw_user_meta_data ->> 'level' in ('High school', 'University', 'Lifelong learner') then u.raw_user_meta_data ->> 'level'
    else 'Lifelong learner'
  end,
  left(coalesce(u.raw_user_meta_data ->> 'country', ''), 100),
  left(coalesce(u.raw_user_meta_data ->> 'learningGoal', ''), 500),
  case
    when jsonb_typeof(u.raw_user_meta_data -> 'interests') = 'array'
      then array(select jsonb_array_elements_text(u.raw_user_meta_data -> 'interests'))
    else '{}'
  end,
  u.email_confirmed_at,
  u.last_sign_in_at,
  coalesce(u.created_at, now()),
  coalesce(u.updated_at, now())
from auth.users as u
where u.email is not null
on conflict (auth_user_id) do nothing;

create trigger on_auth_user_profile_sync
  after insert or update of email, email_confirmed_at, last_sign_in_at
  on auth.users
  for each row execute function private.sync_auth_user_profile();

commit;
