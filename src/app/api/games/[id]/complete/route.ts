import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { checkRateLimit } from '@/lib/rate-limit'

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  if (!UUID_PATTERN.test(id)) {
    return NextResponse.json({ error: 'Invalid game ID' }, { status: 400 })
  }

  const body: unknown = await request.json().catch(() => null)
  const sessionId = typeof body === 'object' && body !== null && !Array.isArray(body)
    ? (body as { sessionId?: unknown }).sessionId
    : null

  if (typeof sessionId !== 'string' || !UUID_PATTERN.test(sessionId)) {
    return NextResponse.json({ error: 'Invalid completion session' }, { status: 400 })
  }

  const rateLimit = checkRateLimit(`complete:${id}`, 100, 60_000)
  if (!rateLimit.allowed) {
    return NextResponse.json(
      { error: 'rate_limited' },
      { status: 429, headers: { 'Retry-After': String(rateLimit.retryAfterSeconds) } }
    )
  }

  const supabase = await createClient()
  const { data, error } = await supabase.rpc('record_game_completion', {
    p_game_id: id,
    p_session_id: sessionId,
  })

  if (error) {
    if (error.message.includes('game_not_found')) {
      return NextResponse.json({ error: 'Game not found' }, { status: 404 })
    }
    console.error('Failed to record game completion', { gameId: id, error })
    return NextResponse.json({ error: 'Failed to record completion' }, { status: 500 })
  }

  return NextResponse.json(data)
}
