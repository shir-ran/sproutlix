import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  if (!UUID_PATTERN.test(id)) {
    return NextResponse.json({ error: 'Invalid practice session' }, { status: 400 })
  }

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    return NextResponse.json({ error: 'Authentication required' }, { status: 401 })
  }

  const { data: revoked, error } = await supabase.rpc('revoke_practice_session', {
    p_session_id: id,
  })

  if (error) {
    console.error('Failed to revoke practice session', { userId: user.id, sessionId: id, error })
    return NextResponse.json({ error: 'Could not revoke the practice session' }, { status: 500 })
  }

  if (!revoked) {
    return NextResponse.json({ error: 'Practice session not found' }, { status: 404 })
  }

  return NextResponse.json({ revoked: true })
}
