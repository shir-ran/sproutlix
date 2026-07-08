import { createClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';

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

  const body = await request.json();
  const { title, instructions, wrongMessage, finishedMessage, payload } = body;

  // 2. Update the game — Supabase RLS ensures only the owner can do this
  //    (the UPDATE policy checks auth.uid() = user_id)
  const { error: updateError } = await supabase
    .from('games')
    .update({
      title,
      instructions: instructions || null,
      wrong_message: wrongMessage || null,
      finished_message: finishedMessage || null,
      payload,
    })
    .eq('id', id)
    .eq('user_id', user.id); // extra safety check on top of RLS

  if (updateError) {
    return NextResponse.json({ error: 'Failed to update game' }, { status: 500 });
  }

  return NextResponse.json({ success: true });
}