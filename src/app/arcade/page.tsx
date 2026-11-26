import { redirect } from 'next/navigation'
import { isGrowthLocale } from '@/lib/growth-session'

export default async function LegacyArcadePage({ searchParams }: { searchParams: Promise<{ lang?: string }> }) {
  const { lang } = await searchParams
  redirect(isGrowthLocale(lang) ? `/free-play?lang=${lang}` : '/free-play')
}
