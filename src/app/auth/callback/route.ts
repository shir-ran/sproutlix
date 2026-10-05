import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { getAppLocale } from '@/lib/site-language'
import { getSafeNextPath } from '@/lib/safe-next-path'

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url)
  const code = searchParams.get('code')
  const lang = getAppLocale(searchParams.get('lang') ?? undefined)
  const nextPath = getSafeNextPath(searchParams.get('next'), lang)

  if (code) {
    const supabase = await createClient()
    await supabase.auth.exchangeCodeForSession(code)
  }

  return NextResponse.redirect(new URL(nextPath, origin))
}
