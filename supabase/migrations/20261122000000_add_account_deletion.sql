-- Allow account owners to erase their personal data without removing games
-- they previously published for the community. Public games are anonymized;
-- private games and every user-owned record are deleted in one transaction.

alter table public.games
  alter column user_id drop not null;

create or replace function public.delete_current_account()
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := auth.uid();
begin
  if v_user_id is null then
    raise exception using errcode = 'P0001', message = 'unauthorized';
  end if;

  -- Practice sessions are personal account data, even when they contain a
  -- public game. Deleting them cascades to practice_session_games.
  delete from public.practice_sessions
  where owner_id = v_user_id;

  -- Deleting games cascades to their completion/session association rows.
  delete from public.games
  where user_id = v_user_id
    and is_public is not true;

  -- Keep intentionally published content while removing its owner link.
  update public.games
  set user_id = null
  where user_id = v_user_id
    and is_public is true;

  delete from public.profiles
  where id = v_user_id;

  -- Removes the email, identity metadata, and active auth sessions. Any future
  -- user-linked tables with an ON DELETE CASCADE foreign key are also erased.
  delete from auth.users
  where id = v_user_id;
end;
$$;

revoke all on function public.delete_current_account() from public;
grant execute on function public.delete_current_account() to authenticated;

comment on function public.delete_current_account() is
  'Permanently deletes the signed-in account and personal records, removes private games, and anonymizes public games.';
