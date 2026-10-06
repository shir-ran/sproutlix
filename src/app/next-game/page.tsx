import type { Metadata } from 'next'
import Link from 'next/link'
import LocaleToggle from '@/components/LocaleToggle'
import { createClient } from '@/lib/supabase/server'
import { getAppLocale, getDirection, type AppLocale } from '@/lib/site-language'

export const metadata: Metadata = {
  title: 'Create the next game',
  description: 'Create a new Sproutlix game from the next learning list.',
  robots: { index: false, follow: false },
}

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i

const COPY: Record<AppLocale, {
  eyebrow: string; title: string; text: string; signedOut: string; signIn: string;
  sameSetup: string; fresh: string; back: string;
}> = {
  en: {
    eyebrow: 'The previous game is complete 🎉', title: 'Ready for the next list?',
    text: 'Create a brand-new game while keeping the setup that already worked.',
    signedOut: 'Sign in on this device to continue. The child’s device does not need an account.',
    signIn: 'Sign in and create the next game', sameSetup: 'New list, same setup',
    fresh: 'Create a new game', back: 'Back to Sproutlix',
  },
  he: {
    eyebrow: 'המשחק הקודם הושלם 🎉', title: 'מוכנים לרשימה הבאה?',
    text: 'צרו משחק חדש לגמרי ושמרו על ההגדרות שכבר עבדו היטב.',
    signedOut: 'התחברו במכשיר הזה כדי להמשיך. אין צורך בחשבון במכשיר של הילד או הילדה.',
    signIn: 'התחברות ויצירת המשחק הבא', sameSetup: 'רשימה חדשה, אותן הגדרות',
    fresh: 'יצירת משחק חדש', back: 'חזרה ל-Sproutlix',
  },
}

export default async function NextGamePage({
  searchParams,
}: {
  searchParams: Promise<{ from?: string; source?: string; lang?: string }>
}) {
  const params = await searchParams
  const locale = getAppLocale(params.lang)
  const copy = COPY[locale]
  const sourceGameId = params.from && UUID_PATTERN.test(params.from) ? params.from : null
  const source = params.source === 'sample' ? 'sample' : null
  const query = new URLSearchParams({ lang: locale })
  if (sourceGameId) query.set('from', sourceGameId)
  if (source) query.set('source', source)
  const nextPath = `/next-game?${query.toString()}`

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  let ownsSourceGame = false

  if (user && sourceGameId) {
    const { data: game } = await supabase
      .from('games')
      .select('id')
      .eq('id', sourceGameId)
      .eq('user_id', user.id)
      .maybeSingle()
    ownsSourceGame = Boolean(game)
  }

  const createParams = new URLSearchParams({ lang: locale })
  if (ownsSourceGame && sourceGameId) createParams.set('from', sourceGameId)
  const createHref = `/dashboard/create?${createParams.toString()}`
  const loginHref = `/login?lang=${locale}&next=${encodeURIComponent(nextPath)}`
  const englishQuery = new URLSearchParams(query); englishQuery.set('lang', 'en')
  const hebrewQuery = new URLSearchParams(query); hebrewQuery.set('lang', 'he')

  return (
    <main lang={locale} dir={getDirection(locale)} className="min-h-screen bg-gradient-to-br from-green-50 via-white to-emerald-100 px-4 py-8 text-gray-800 sm:py-16">
      <div className="mx-auto max-w-lg">
        <div className="flex items-center justify-between gap-3">
          <Link href={`/?lang=${locale}`} className="font-bold text-green-700 hover:underline">🌱 Sproutlix</Link>
          <LocaleToggle locale={locale} englishHref={`/next-game?${englishQuery.toString()}`} hebrewHref={`/next-game?${hebrewQuery.toString()}`} />
        </div>
        <section className="mt-8 rounded-3xl border border-green-100 bg-white p-7 text-center shadow-xl shadow-green-900/10 sm:p-10">
          <p className="text-sm font-bold uppercase tracking-[0.15em] text-green-700">{copy.eyebrow}</p>
          <h1 className="mt-3 text-3xl font-black text-gray-900">{copy.title}</h1>
          <p className="mt-4 leading-7 text-gray-600">{copy.text}</p>
          {!user && <p className="mt-4 rounded-2xl bg-green-50 px-4 py-3 text-sm font-medium leading-6 text-green-800">{copy.signedOut}</p>}
          <Link href={user ? createHref : loginHref} className="mt-7 block rounded-xl bg-green-600 px-5 py-4 text-lg font-bold text-white shadow-md transition hover:bg-green-700">
            {user ? (ownsSourceGame ? copy.sameSetup : copy.fresh) : copy.signIn}
          </Link>
          <Link href={`/?lang=${locale}`} className="mt-4 inline-block text-sm font-semibold text-gray-500 hover:text-green-700 hover:underline">{copy.back}</Link>
        </section>
      </div>
    </main>
  )
}
