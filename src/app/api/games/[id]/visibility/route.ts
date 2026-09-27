import { MAX_RECOMMENDED_AGE, MIN_RECOMMENDED_AGE } from '@/lib/constants'
import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const supabase = await createClient()
  const { id } = await params
  const { data: { user }, error: authError } = await supabase.auth.getUser()

  if (authError || !user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const body: unknown = await request.json()
  if (typeof body !== 'object' || body === null || Array.isArray(body)) {
    return NextResponse.json({ error: 'Request body must be an object' }, { status: 400 })
  }

  const { isPublic, targetAge } = body as Record<string, unknown>
  const validAge = targetAge === null || (
    Number.isInteger(targetAge) &&
    Number(targetAge) >= MIN_RECOMMENDED_AGE &&
    Number(targetAge) <= MAX_RECOMMENDED_AGE
  )

  if (typeof isPublic !== 'boolean' || !validAge) {
    return NextResponse.json({ error: 'Invalid visibility or recommended age' }, { status: 400 })
  }

  const { data: game, error } = await supabase
    .from('games')
    .update({ is_public: isPublic, target_age: targetAge })
    .eq('id', id)
    .eq('user_id', user.id)
    .select('is_public, target_age')
    .maybeSingle()

  if (error) return NextResponse.json({ error: 'Failed to update game visibility' }, { status: 500 })
  if (!game) return NextResponse.json({ error: 'Game not found' }, { status: 404 })

  return NextResponse.json({ isPublic: game.is_public, targetAge: game.target_age })
}
