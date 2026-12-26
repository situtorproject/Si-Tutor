-- Update existing profiles without consuming a new user_id on every login.
-- Preserve current IDs, roles and enrollments. Run once in Supabase SQL Editor.
begin;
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
commit;
