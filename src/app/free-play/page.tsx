import GrowthArcade from '@/components/GrowthArcade'
import { GROWTH_GAME_TYPES, isGrowthLocale, type GrowthGame } from '@/lib/growth-session'
import { createClient } from '@/lib/supabase/server'
import { getSiteUrl } from '@/lib/site-url'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Free Play' }

const BATCH = 500

export default async function FreePlayPage({ searchParams }: { searchParams: Promise<{ lang?: string }> }) {
  const { lang } = await searchParams
  const supabase = await createClient()
  const games: GrowthGame[] = []
  let unavailable = false

  // The catalogue is identical for all visitors. The player's filters never leave the browser.
  for (let offset = 0; ; offset += BATCH) {
    const { data, error } = await supabase.from('games')
      .select('id, title, subject, game_type, learning_language, translation_language, target_age')
      .eq('is_public', true)
      .in('game_type', GROWTH_GAME_TYPES)
      .order('id')
      .range(offset, offset + BATCH - 1)
      .returns<GrowthGame[]>()
    if (error) {
      unavailable = true
      break
    }
    games.push(...data)
    if (data.length < BATCH) break
  }

  return <GrowthArcade initialLocale={isGrowthLocale(lang) ? lang : 'en'} games={games} unavailable={unavailable} siteUrl={getSiteUrl().origin} />
}
