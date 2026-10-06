-- Temporary, ordered groups of existing games that can be shared with a child.
-- Child progress is intentionally kept in the child's browser, not in the DB.

create table if not exists public.practice_sessions (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null,
  revoked_at timestamptz,
  constraint practice_sessions_title_length check (char_length(title) between 1 and 120),
  constraint practice_sessions_expiration_after_creation check (expires_at > created_at)
);

create table if not exists public.practice_session_games (
  session_id uuid not null references public.practice_sessions(id) on delete cascade,
  game_id uuid not null references public.games(id) on delete cascade,
  position smallint not null,
  primary key (session_id, game_id),
  unique (session_id, position),
  constraint practice_session_games_position_positive check (position > 0)
);

create index if not exists practice_sessions_owner_created_idx
  on public.practice_sessions (owner_id, created_at desc);

create index if not exists practice_sessions_expiration_idx
  on public.practice_sessions (expires_at)
  where revoked_at is null;

alter table public.practice_sessions enable row level security;
alter table public.practice_session_games enable row level security;

create policy "Owners can read their practice sessions"
  on public.practice_sessions for select
  to authenticated
  using (owner_id = auth.uid());

create policy "Owners can delete their practice sessions"
  on public.practice_sessions for delete
  to authenticated
  using (owner_id = auth.uid());

create policy "Owners can read their practice session games"
  on public.practice_session_games for select
  to authenticated
  using (
    exists (
      select 1
      from public.practice_sessions ps
      where ps.id = session_id
        and ps.owner_id = auth.uid()
    )
  );

revoke insert, update on public.practice_sessions from anon, authenticated;
revoke insert, update on public.practice_session_games from anon, authenticated;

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

  if v_game_count < 2 or v_game_count > 10 then
    raise exception 'A practice session must contain between 2 and 10 games';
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
  select v_session_id, game_id, position::smallint
  from unnest(p_game_ids) with ordinality as selected(game_id, position);

  return v_session_id;
end;
$$;

create or replace function public.get_practice_session(p_session_id uuid)
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  select jsonb_build_object(
    'id', ps.id,
    'title', ps.title,
    'expires_at', ps.expires_at,
    'games', coalesce(
      jsonb_agg(
        jsonb_build_object(
          'id', g.id,
          'title', g.title,
          'subject', g.subject,
          'game_type', g.game_type,
          'position', psg.position
        ) order by psg.position
      ),
      '[]'::jsonb
    )
  )
  from public.practice_sessions ps
  join public.practice_session_games psg on psg.session_id = ps.id
  join public.games g on g.id = psg.game_id
  where ps.id = p_session_id
    and ps.revoked_at is null
    and ps.expires_at > now()
  group by ps.id, ps.title, ps.expires_at;
$$;

revoke all on function public.create_practice_session(text, timestamptz, uuid[]) from public;
grant execute on function public.create_practice_session(text, timestamptz, uuid[]) to authenticated;

revoke all on function public.get_practice_session(uuid) from public;
grant execute on function public.get_practice_session(uuid) to anon, authenticated;

comment on table public.practice_sessions is
  'Short-lived parent-created groups of games shared through one unguessable link.';

comment on function public.get_practice_session(uuid) is
  'Returns the minimal public manifest for an active practice session; no parent or child data is exposed.';
