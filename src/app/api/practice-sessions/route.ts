import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import {
  MAX_PRACTICE_SESSION_GAMES,
  MIN_PRACTICE_SESSION_GAMES,
  PRACTICE_SESSION_EXPIRY_DAYS,
} from '@/lib/practice-sessions'

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i

interface CreatePracticeSessionBody {
  title?: unknown
  gameIds?: unknown
  expiresInDays?: unknown
}

export async function POST(request: Request) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return NextResponse.json({ error: 'Authentication required' }, { status: 401 })
  }

  let body: CreatePracticeSessionBody
  try {
    body = await request.json() as CreatePracticeSessionBody
  } catch {
    console.error('Failed to parse request body as JSON', { userId: user.id})
    return NextResponse.json({ error: 'Invalid request body' }, { status: 400 })
  }

  const title = typeof body.title === 'string' ? body.title.trim() : ''
  const gameIds = Array.isArray(body.gameIds)
    ? body.gameIds.filter((value): value is string => typeof value === 'string')
    : []
  const expiresInDays = typeof body.expiresInDays === 'number' ? body.expiresInDays : 7

  if (!title || title.length > 120) {
    console.error('Invalid title for practice session', { userId: user.id, title })
    return NextResponse.json({ error: 'Title must contain between 1 and 120 characters' }, { status: 400 })
  }

  if (
    gameIds.length < MIN_PRACTICE_SESSION_GAMES
    || gameIds.length > MAX_PRACTICE_SESSION_GAMES
    || new Set(gameIds).size !== gameIds.length
    || gameIds.some((id) => !UUID_PATTERN.test(id))
  ) {
    console.error('Invalid game IDs for practice session', { userId: user.id, gameIds })
    return NextResponse.json({ error: `Choose ${MIN_PRACTICE_SESSION_GAMES}–${MAX_PRACTICE_SESSION_GAMES} different games` }, { status: 400 })
  }

  if (!PRACTICE_SESSION_EXPIRY_DAYS.includes(expiresInDays as (typeof PRACTICE_SESSION_EXPIRY_DAYS)[number])) {
    console.error('Invalid expiration for practice session', { userId: user.id, expiresInDays })
    return NextResponse.json({ error: 'Invalid expiration' }, { status: 400 })
  }

  const expiresAt = new Date(Date.now() + expiresInDays * 24 * 60 * 60 * 1000).toISOString()
  const { data: sessionId, error } = await supabase.rpc('create_practice_session', {
    p_title: title,
    p_expires_at: expiresAt,
    p_game_ids: gameIds,
  })

  if (error || typeof sessionId !== 'string') {
    console.error('Failed to create practice session', { userId: user.id, error })
    return NextResponse.json({ error: 'Could not create the practice session' }, { status: 400 })
  }

  return NextResponse.json({
    id: sessionId,
    path: `/practice/${sessionId}`,
    expiresAt,
  }, { status: 201 })
}
