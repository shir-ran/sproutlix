import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import PracticeSessionList from '@/components/PracticeSessionList'
import { isPracticeSessionManifest } from '@/lib/practice-sessions'
import { getAppLocale } from '@/lib/site-language'
import { createClient } from '@/lib/supabase/server'

export const metadata: Metadata = {
  title: 'Practice session',
  robots: { index: false, follow: false },
}

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i

export default async function PracticeSessionPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>
  searchParams: Promise<{ lang?: string }>
}) {
  const { id } = await params
  const locale = getAppLocale((await searchParams).lang)
  if (!UUID_PATTERN.test(id)) notFound()

  const supabase = await createClient()
  const { data, error } = await supabase.rpc('get_practice_session', { p_session_id: id })
  if (error || !isPracticeSessionManifest(data) || data.games.length === 0) notFound()

  return <PracticeSessionList session={data} locale={locale} />
}
