import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

export async function POST(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const supabase = await createClient()
  const { data, error } = await supabase.rpc('increment_game_play_count', { game_id: id })

  if (error) {
    console.error('Failed to increment game play count', error)
    return NextResponse.json({ error: 'Failed to count play' }, { status: 500 })
  }
  if (data === null) return NextResponse.json({ error: 'Game not found' }, { status: 404 })

  return NextResponse.json({ playCount: data })
}
