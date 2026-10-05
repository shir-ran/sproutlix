-- Record anonymous game completions without storing child identity or answers.
-- A random browser-session UUID deduplicates rerenders and page refreshes.

alter table public.games
  add column if not exists completion_count bigint not null default 0,
  add column if not exists last_completed_at timestamptz;

alter table public.games
  drop constraint if exists games_completion_count_nonnegative;

alter table public.games
  add constraint games_completion_count_nonnegative
  check (completion_count >= 0);

create table if not exists public.game_completion_sessions (
  game_id uuid not null references public.games(id) on delete cascade,
  session_id uuid not null,
  completed_at timestamptz not null default now(),
  primary key (game_id, session_id)
);

alter table public.game_completion_sessions enable row level security;
revoke all on table public.game_completion_sessions from anon, authenticated;

create index if not exists game_completion_sessions_completed_at_idx
  on public.game_completion_sessions (completed_at);

create or replace function public.record_game_completion(
  p_game_id uuid,
  p_session_id uuid
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_inserted integer;
  v_completion_count bigint;
begin
  if not exists (
    select 1 from public.games where id = p_game_id
  ) then
    raise exception using errcode = 'P0001', message = 'game_not_found';
  end if;

  insert into public.game_completion_sessions (game_id, session_id)
  values (p_game_id, p_session_id)
  on conflict (game_id, session_id) do nothing;

  get diagnostics v_inserted = row_count;

  if v_inserted = 1 then
    update public.games
    set completion_count = completion_count + 1,
        last_completed_at = now()
    where id = p_game_id
    returning completion_count into v_completion_count;
  else
    select completion_count
    into v_completion_count
    from public.games
    where id = p_game_id;
  end if;

  return jsonb_build_object(
    'recorded', v_inserted = 1,
    'completion_count', v_completion_count
  );
end;
$$;

revoke all on function public.record_game_completion(uuid, uuid) from public;
grant execute on function public.record_game_completion(uuid, uuid) to anon, authenticated;

comment on function public.record_game_completion(uuid, uuid) is
  'Records at most one completion per anonymous browser session and atomically updates the game aggregate.';
