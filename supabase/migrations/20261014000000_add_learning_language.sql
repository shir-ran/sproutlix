-- Store the language being learned separately from the language used for
-- translations and explanations. Existing games remain English-learning games.
alter table public.games
  add column if not exists learning_language text;

update public.games
set learning_language = 'English'
where learning_language is null;

alter table public.games
  alter column learning_language set default 'English',
  alter column learning_language set not null;

-- Replace the old RPC signature so every newly created game records its
-- learning language in the same atomic transaction as the credit deduction.
drop function if exists public.create_game_with_credit(
  text, text, text, text, jsonb, text, text, text, boolean
);

create function public.create_game_with_credit(
  p_title text,
  p_subject text,
  p_translation_language text,
  p_learning_language text,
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

  if p_learning_language is null
    or length(trim(p_learning_language)) = 0
    or length(p_learning_language) > 50
    or p_translation_language = p_learning_language then
    raise exception using errcode = 'P0001', message = 'invalid_learning_language';
  end if;

  if p_game_type not in ('word_scramble', 'matching_cards', 'quiz', 'fill_blank')
    or p_payload is null
    or jsonb_typeof(p_payload) <> 'object' then
    raise exception using errcode = 'P0001', message = 'invalid_game_payload';
  end if;

  insert into public.profiles (id, game_credits_remaining)
  values (v_user_id, 30)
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
    learning_language,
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
    trim(p_learning_language),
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
  text, text, text, text, text, jsonb, text, text, text, boolean
) from public;

grant execute on function public.create_game_with_credit(
  text, text, text, text, text, jsonb, text, text, text, boolean
) to authenticated;

comment on function public.create_game_with_credit(
  text, text, text, text, text, jsonb, text, text, text, boolean
) is 'Atomically persists one authenticated user game with its learning language and consumes one game credit.';
