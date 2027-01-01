-- First-admin bootstrap:
-- 1. In Supabase Dashboard > Authentication > Providers, turn off public sign-ups.
-- 2. In Authentication > Users, create the first admin user yourself.
-- 3. Replace the UUID below with that user's Auth user ID, then run this file.
-- 4. Never insert an email/password or a service_role key here.

do $$
declare
  first_admin_id uuid := '00000000-0000-0000-0000-000000000000';
begin
  if first_admin_id = '00000000-0000-0000-0000-000000000000'::uuid then
    raise exception 'Replace first_admin_id in this file with the real Supabase Auth user ID before running it.';
  end if;
  if not exists (select 1 from auth.users where id = first_admin_id) then
    raise exception 'No Supabase Auth user exists with that ID.';
  end if;

  insert into public.admin_users (user_id, is_active)
  values (first_admin_id, true)
  on conflict (user_id) do update set is_active = true;
end;
$$;
