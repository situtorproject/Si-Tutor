-- The app's server-only Supabase key uses the service_role database role.
-- Grant the explicit table privileges required by the server repository.
begin;

grant select, insert, update, delete on table public.profiles to service_role;
grant select, insert, update, delete on table public.enrollments to service_role;
grant select on table public.app_roles to service_role;

commit;
