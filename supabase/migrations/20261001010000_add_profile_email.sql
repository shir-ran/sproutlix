-- Keep a convenient copy of the authenticated user's email on their profile.
-- auth.users remains the source of truth; this column is synchronized by the
-- trigger below for email/password and OAuth providers such as Google.

alter table public.profiles
  add column if not exists email text;

comment on column public.profiles.email is
  'Email copied from auth.users. Managed by sync_auth_user_profile_email().';

create or replace function public.sync_auth_user_profile_email()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, plan, game_credits_remaining, email)
  values (new.id, 'free', 30, new.email)
  on conflict (id) do update
    set email = excluded.email;

  return new;
end;
$$;

revoke all on function public.sync_auth_user_profile_email() from public;

drop trigger if exists sync_auth_user_profile_email on auth.users;

create trigger sync_auth_user_profile_email
after insert or update of email on auth.users
for each row execute function public.sync_auth_user_profile_email();

-- Populate the column for accounts that existed before this trigger,
-- including users who previously signed in through Google.
insert into public.profiles (id, plan, game_credits_remaining, email)
select id, 'free', 30, email
from auth.users
on conflict (id) do update
  set email = excluded.email;
