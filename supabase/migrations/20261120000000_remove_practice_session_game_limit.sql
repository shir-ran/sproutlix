-- Practice sessions may contain every game a parent chooses, including an
-- entire bulk-created batch. A bigint position removes the previous smallint
-- storage ceiling while preserving stable game order.

alter table public.practice_session_games
  alter column position type bigint;

create or replace function public.create_practice_session(
  p_title text,
  p_expires_at timestamptz,
  p_game_ids uuid[]
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid := auth.uid();
  v_session_id uuid;
  v_title text := nullif(trim(p_title), '');
  v_game_count integer := coalesce(array_length(p_game_ids, 1), 0);
begin
  if v_user_id is null then
    raise exception 'Authentication required';
  end if;

  if v_title is null or char_length(v_title) > 120 then
    raise exception 'Invalid practice session title';
  end if;

  if v_game_count < 1 then
    raise exception 'A practice session must contain at least one game';
  end if;

  if (select count(distinct game_id) from unnest(p_game_ids) as selected(game_id)) <> v_game_count then
    raise exception 'Games in a practice session must be unique';
  end if;

  if p_expires_at is null or p_expires_at <= now() or p_expires_at > now() + interval '31 days' then
    raise exception 'Invalid practice session expiration';
  end if;

  if (
    select count(*)
    from public.games
    where id = any(p_game_ids)
      and user_id = v_user_id
  ) <> v_game_count then
    raise exception 'One or more games do not belong to the current user';
  end if;

  insert into public.practice_sessions (owner_id, title, expires_at)
  values (v_user_id, v_title, p_expires_at)
  returning id into v_session_id;

  insert into public.practice_session_games (session_id, game_id, position)
  select v_session_id, game_id, position
  from unnest(p_game_ids) with ordinality as selected(game_id, position);

  return v_session_id;
end;
$$;

revoke all on function public.create_practice_session(text, timestamptz, uuid[]) from public;
grant execute on function public.create_practice_session(text, timestamptz, uuid[]) to authenticated;

comment on function public.create_practice_session(text, timestamptz, uuid[]) is
  'Creates an ordered practice session from one or more unique games owned by the current parent, with no product-level maximum.';
