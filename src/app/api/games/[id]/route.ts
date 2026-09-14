import { createClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';
import { GAME_TYPES, type GameType, validateGamePayload } from '@/lib/game-validation';

const isText = (value: unknown, required = false): value is string =>
  typeof value === 'string' && value.length <= 8_000 && (!required || value.trim().length > 0);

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
