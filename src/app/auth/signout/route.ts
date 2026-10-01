import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

export async function POST(request: Request) {
  const supabase = await createClient()
  await supabase.auth.signOut()

  const requestUrl = new URL(request.url)
  const lang = requestUrl.searchParams.get('lang') === 'he' ? 'he' : 'en'
  const destination = new URL('/', process.env.NEXT_PUBLIC_SITE_URL || requestUrl.origin)
  destination.searchParams.set('lang', lang)

  return NextResponse.redirect(destination)
}
