-- Every profile starts with a fixed game-creation balance. The balance is
-- consumed only by create_game_with_credit(), which saves the game and
-- decrements the balance in the same PostgreSQL transaction.

alter table public.profiles
  add column if not exists game_credits_remaining integer;

update public.profiles
set game_credits_remaining = 30
where game_credits_remaining is null;

alter table public.profiles
  alter column game_credits_remaining set default 30,
  alter column game_credits_remaining set not null;

do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'profiles_game_credits_remaining_nonnegative'
      and conrelid = 'public.profiles'::regclass
  ) then
    alter table public.profiles
      add constraint profiles_game_credits_remaining_nonnegative
      check (game_credits_remaining >= 0);
  end if;
end
$$;

-- Prevent authenticated clients from minting credits by updating their own
-- profile through the Data API. SECURITY DEFINER quota functions execute as
-- their database owner and remain able to change the balance.
create or replace function public.protect_game_credit_balance()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if current_user not in ('postgres', 'service_role', 'supabase_admin') then
    if tg_op = 'INSERT' then
      new.game_credits_remaining := 30;
    elsif new.game_credits_remaining is distinct from old.game_credits_remaining then
      raise exception using errcode = 'P0001', message = 'game_credit_balance_is_server_managed';
    end if;
  end if;

  return new;
end;
$$;

drop trigger if exists protect_game_credit_balance on public.profiles;

create trigger protect_game_credit_balance
before insert or update on public.profiles
for each row execute function public.protect_game_credit_balance();

revoke all on function public.protect_game_credit_balance() from public;

create or replace function public.create_game_with_credit(
  p_title text,
  p_subject text,
  p_translation_language text,
  p_game_type text,
  p_payload jsonb,
  p_instructions text,
  p_wrong_message text,
  p_finished_message text,
  p_is_public boolean
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := auth.uid();
  v_game_id uuid;
  v_remaining integer;
begin
  if v_user_id is null then
    raise exception using errcode = 'P0001', message = 'unauthorized';
  end if;

  if p_title is null or length(trim(p_title)) = 0 or length(p_title) > 200 then
    raise exception using errcode = 'P0001', message = 'invalid_game_title';
  end if;

  if p_game_type not in ('word_scramble', 'matching_cards', 'quiz', 'fill_blank')
    or p_payload is null
    or jsonb_typeof(p_payload) <> 'object' then
    raise exception using errcode = 'P0001', message = 'invalid_game_payload';
  end if;

  -- Profiles are currently created lazily in the application. Keep that
  -- behaviour safe for accounts that do not have a profile row yet.
  insert into public.profiles (id, plan, game_credits_remaining)
  values (v_user_id, 'free', 30)
  on conflict (id) do nothing;

  update public.profiles
  set game_credits_remaining = game_credits_remaining - 1
  where id = v_user_id
    and game_credits_remaining > 0
  returning game_credits_remaining into v_remaining;

  if not found then
    raise exception using errcode = 'P0001', message = 'insufficient_game_credits';
  end if;

  insert into public.games (
    user_id,
    title,
    subject,
    translation_language,
    game_type,
    payload,
    instructions,
    wrong_message,
    finished_message,
    is_public
  )
  values (
    v_user_id,
    trim(p_title),
    p_subject,
    p_translation_language,
    p_game_type,
    p_payload,
    nullif(trim(p_instructions), ''),
    nullif(trim(p_wrong_message), ''),
    nullif(trim(p_finished_message), ''),
    coalesce(p_is_public, false)
  )
  returning id into v_game_id;

  return jsonb_build_object(
    'game_id', v_game_id,
    'remaining_credits', v_remaining
  );
end;
$$;

revoke all on function public.create_game_with_credit(
  text, text, text, text, jsonb, text, text, text, boolean
) from public;

grant execute on function public.create_game_with_credit(
  text, text, text, text, jsonb, text, text, text, boolean
) to authenticated;

comment on function public.create_game_with_credit(
  text, text, text, text, jsonb, text, text, text, boolean
) is 'Atomically persists one authenticated user game and consumes one game credit.';
