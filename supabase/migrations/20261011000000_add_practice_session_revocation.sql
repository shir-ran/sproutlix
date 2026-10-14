-- Allow a parent to invalidate a shared practice-session link without
-- deleting the session record or exposing direct UPDATE access.

create or replace function public.revoke_practice_session(p_session_id uuid)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
begin
  if auth.uid() is null then
    raise exception using errcode = 'P0001', message = 'unauthorized';
  end if;

  update public.practice_sessions
  set revoked_at = now()
  where id = p_session_id
    and owner_id = auth.uid()
    and revoked_at is null;

  return found;
end;
$$;

revoke all on function public.revoke_practice_session(uuid) from public;
grant execute on function public.revoke_practice_session(uuid) to authenticated;

comment on function public.revoke_practice_session(uuid) is
  'Lets the owning parent permanently invalidate a practice-session share link.';

create or replace function public.list_my_practice_sessions()
returns table (
  id uuid,
  title text,
  created_at timestamptz,
  expires_at timestamptz,
  revoked_at timestamptz,
  game_count bigint,
  status text
)
language sql
stable
security definer
set search_path = ''
as $$
  select
    ps.id,
    ps.title,
    ps.created_at,
    ps.expires_at,
    ps.revoked_at,
    count(psg.game_id) as game_count,
    case
      when ps.revoked_at is not null then 'revoked'
      when ps.expires_at <= now() then 'expired'
      else 'active'
    end as status
  from public.practice_sessions ps
  left join public.practice_session_games psg on psg.session_id = ps.id
  where ps.owner_id = auth.uid()
  group by ps.id
  order by ps.created_at desc
  limit 50;
$$;

revoke all on function public.list_my_practice_sessions() from public;
grant execute on function public.list_my_practice_sessions() to authenticated;

comment on function public.list_my_practice_sessions() is
  'Returns the signed-in parent session manifests and expiry status without child progress data.';
