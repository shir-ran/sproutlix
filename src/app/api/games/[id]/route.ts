import { createClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';
import { GAME_TYPES, type GameType, validateGamePayload } from '@/lib/game-validation';
import { buildTemplatePayload, getCompatibleTemplates, getVocabularyPairs } from '@/lib/game-templates';
import { DEFAULT_LEARNING_LANGUAGE, isLearningLanguage } from '@/lib/learning-languages';

const isText = (value: unknown, required = false): value is string =>
  typeof value === 'string' && value.length <= 8_000 && (!required || value.trim().length > 0);

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const supabase = await createClient();
  const { id } = await params;
  const { data: { user }, error: authError } = await supabase.auth.getUser();

  if (authError || !user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { data: game, error } = await supabase
    .from('games')
    .select('game_type, learning_language, translation_language, instructions, wrong_message, finished_message, payload')
    .eq('id', id)
    .eq('user_id', user.id)
    .maybeSingle();

  if (error) return NextResponse.json({ error: 'Failed to load game setup' }, { status: 500 });
  if (!game) return NextResponse.json({ error: 'Game not found' }, { status: 404 });

  const payload = typeof game.payload === 'object' && game.payload !== null
    ? game.payload as { quiz_mode?: unknown; items?: unknown }
    : {};
  const itemCount = Array.isArray(payload.items) ? payload.items.length : undefined;

  return NextResponse.json({
    gameType: game.game_type,
    learningLanguage: game.learning_language ?? 'English',
    translationLanguage: game.translation_language,
    instructions: game.instructions ?? '',
    wrongMessage: game.wrong_message ?? '',
    finishedMessage: game.finished_message ?? '',
    quizMode: payload.quiz_mode === 'grammar' ? 'grammar' : 'vocabulary',
    questionCount: itemCount,
  });
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  if (request.headers.get('content-type')?.split(';')[0].trim() !== 'application/json') {
    return NextResponse.json({ error: 'Expected JSON' }, { status: 415 });
  }
  const supabase = await createClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const body = await request.json().catch(() => null);
  const title = typeof body?.title === 'string' ? body.title.trim() : '';
  if (!title || title.length > 200) return NextResponse.json({ error: 'Invalid game title' }, { status: 400 });

  const { id } = await params;
  const { data: game, error: sourceError } = await supabase
    .from('games')
    .select('game_type, subject, payload, learning_language, translation_language, wrong_message, finished_message')
    .eq('id', id)
    .eq('user_id', user.id)
    .maybeSingle();
  if (sourceError) return NextResponse.json({ error: 'Failed to load game' }, { status: 500 });
  if (!game) return NextResponse.json({ error: 'Game not found' }, { status: 404 });

  const pairs = getVocabularyPairs(game.game_type, game.payload);
  const template = getCompatibleTemplates(game.game_type, pairs).find(type => type === body.gameType);
  if (!template) return NextResponse.json({ error: 'incompatible_template' }, { status: 400 });

  const subject = game.subject?.trim() || title;
  const payload = validateGamePayload(buildTemplatePayload(template, subject, pairs), template);
  if (!payload.success) return NextResponse.json({ error: 'incompatible_template' }, { status: 400 });

  const { data: created, error } = await supabase.rpc('create_game_with_credit', {
    p_title: title,
    p_subject: subject,
    p_learning_language: isLearningLanguage(game.learning_language) ? game.learning_language : DEFAULT_LEARNING_LANGUAGE,
    p_translation_language: game.translation_language,
    p_game_type: template,
    p_payload: payload.data,
    p_instructions: null,
    p_wrong_message: game.wrong_message,
    p_finished_message: game.finished_message,
    p_is_public: false,
  });
  if (error?.message.includes('insufficient_game_credits')) {
    return NextResponse.json({ error: 'insufficient_game_credits' }, { status: 403 });
  }
  if (error || !created?.game_id) return NextResponse.json({ error: 'Failed to create game' }, { status: 500 });
  return NextResponse.json({ gameId: created.game_id }, { status: 201 });
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const supabase = await createClient();
  const { id } = await params;

  // 1. Auth check — only the game owner can edit
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { data: game, error: gameError } = await supabase
    .from('games')
    .select('game_type')
    .eq('id', id)
    .eq('user_id', user.id)
    .maybeSingle();
  if (gameError) return NextResponse.json({ error: 'Failed to load game' }, { status: 500 });
  if (!game) return NextResponse.json({ error: 'Game not found' }, { status: 404 });
  if (!GAME_TYPES.includes(game.game_type as GameType)) return NextResponse.json({ error: 'Unsupported game type' }, { status: 400 });

  const body: unknown = await request.json();
  if (typeof body !== 'object' || body === null || Array.isArray(body)) {
    return NextResponse.json({ error: 'Request body must be an object' }, { status: 400 });
  }
  const { title, instructions, wrongMessage, finishedMessage, payload } = body as Record<string, unknown>;
  if (!isText(title, true) || !isText(instructions) || !isText(wrongMessage) || !isText(finishedMessage)) {
    return NextResponse.json({ error: 'Invalid game text' }, { status: 400 });
  }
  const payloadValidation = validateGamePayload(payload, game.game_type as GameType);
  if (!payloadValidation.success) {
    return NextResponse.json({ error: payloadValidation.error }, { status: 400 });
  }

  // 2. Update the game — Supabase RLS ensures only the owner can do this
  //    (the UPDATE policy checks auth.uid() = user_id)
  const { error: updateError } = await supabase
    .from('games')
    .update({
      title: title.trim(),
      instructions: instructions.trim() || null,
      wrong_message: wrongMessage.trim() || null,
      finished_message: finishedMessage.trim() || null,
      payload: payloadValidation.data,
    })
    .eq('id', id)
    .eq('user_id', user.id); // extra safety check on top of RLS

  if (updateError) {
    return NextResponse.json({ error: 'Failed to update game' }, { status: 500 });
  }

  return NextResponse.json({ success: true });
}
