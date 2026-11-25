import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import DashboardTabs from '../../components/DashboardTabs'
import AccountDetails from '@/components/AccountDetails'
import { INITIAL_GAME_QUOTA, MAX_RECOMMENDED_AGE, MIN_RECOMMENDED_AGE } from '@/lib/constants'
import { getAppLocale } from '@/lib/site-language'
import type { PracticeSessionSummary } from '@/components/PracticeSessionsPanel'
import { isLearningLanguage } from '@/lib/learning-languages'

const PAGE_SIZE = 12
const GAME_TYPES = ['word_scramble', 'matching_cards', 'quiz', 'fill_blank'] as const

function isDateInput(value: string | undefined): value is string {
  return typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(`${value}T00:00:00.000Z`))
}

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{
    lang?: string
    tab?: string
    sort?: string
    q?: string
    language?: string
    game_type?: string
    target_age?: string
    my_language?: string
    my_game_type?: string
    created_from?: string
    created_to?: string
    page?: string
  }>
}) {
  const params = await searchParams
  const locale = getAppLocale(params.lang)
  const copy = locale === 'he'
    ? { games: 'משחקים', importList: 'ייבוא רשימה', newGame: 'משחק חדש' }
    : { games: 'Games', importList: 'Import list', newGame: 'New Game' }
  const tab = params.tab ?? 'my'
  const sort = params.sort ?? 'newest'
  const q = params.q ?? ''
  const language = params.language ?? ''
  const game_type = params.game_type ?? ''
  const my_language = isLearningLanguage(params.my_language) ? params.my_language : ''
  const my_game_type = GAME_TYPES.includes(params.my_game_type as (typeof GAME_TYPES)[number]) ? params.my_game_type! : ''
  const created_from = isDateInput(params.created_from) ? params.created_from : ''
  const created_to = isDateInput(params.created_to) ? params.created_to : ''
  const requestedAge = Number(params.target_age ?? '')
  const target_age = Number.isInteger(requestedAge) && requestedAge >= MIN_RECOMMENDED_AGE && requestedAge <= MAX_RECOMMENDED_AGE
    ? String(requestedAge)
    : ''
  const page = Math.max(1, Number(params.page ?? '1') || 1)
  const start = (page - 1) * PAGE_SIZE
  const end = start + PAGE_SIZE - 1

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect(`/login?lang=${locale}`)

  if (tab === 'account') {
    return <AccountDetails user={user} supabase={supabase} locale={locale} />
  }

  // ── My Games query ──
  let myGamesQuery = supabase
    .from('games')
    .select('*', { count: 'exact' })
    .eq('user_id', user.id)

  if (my_language === 'English') {
    // Games created before learning-language support are displayed as English
    // throughout the dashboard, so include them in the English filter as well.
    myGamesQuery = myGamesQuery.or('learning_language.eq.English,learning_language.is.null')
  } else if (my_language) {
    myGamesQuery = myGamesQuery.eq('learning_language', my_language)
  }
  if (my_game_type) myGamesQuery = myGamesQuery.eq('game_type', my_game_type)
  if (created_from) myGamesQuery = myGamesQuery.gte('created_at', `${created_from}T00:00:00.000Z`)
  if (created_to) myGamesQuery = myGamesQuery.lte('created_at', `${created_to}T23:59:59.999Z`)

  switch (sort) {
    case 'oldest':
      myGamesQuery = myGamesQuery.order('created_at', { ascending: true })
      break
    case 'title_az':
      myGamesQuery = myGamesQuery.order('title', { ascending: true })
      break
    case 'title_za':
      myGamesQuery = myGamesQuery.order('title', { ascending: false })
      break
    default:
      myGamesQuery = myGamesQuery.order('created_at', { ascending: false })
  }

  const { data: myGames, count: myGamesCount } = await myGamesQuery.range(start, end)

  // Read the remaining creation balance. Profiles that have not yet been
  // materialized receive the initial quota when their first game is saved.
  const { data: profile } = await supabase
    .from('profiles')
    .select('game_credits_remaining')
    .eq('id', user.id)
    .single()

  const gamesRemaining = profile?.game_credits_remaining ?? INITIAL_GAME_QUOTA
  const gamesUsed = Math.max(0, INITIAL_GAME_QUOTA - gamesRemaining)
  const isAtLimit = gamesRemaining <= 0
  const hasMoreMyGames = (myGamesCount ?? 0) > page * PAGE_SIZE

  // ── Public Games query ──
  let publicQuery = supabase
    .from('games')
    .select('*', { count: 'exact' })
    .eq('is_public', true)
    .order('created_at', { ascending: false })

  if (q) publicQuery = publicQuery.ilike('title', `%${q}%`)
  if (language) publicQuery = publicQuery.eq('translation_language', language)
  if (game_type) publicQuery = publicQuery.eq('game_type', game_type)
  if (target_age) publicQuery = publicQuery.eq('target_age', Number(target_age))

  const { data: publicGames, count: publicGamesCount } = await publicQuery.range(start, end)
  const hasMorePublicGames = (publicGamesCount ?? 0) > page * PAGE_SIZE

  // Practice-session progress is intentionally not queried or stored here.
  // The parent sees only the session manifest and its link expiration.
  const { data: practiceSessionRows } = await supabase.rpc('list_my_practice_sessions')
  const practiceSessions = (practiceSessionRows ?? []).map((session: Omit<PracticeSessionSummary, 'game_count'> & { game_count: number | string }) => ({
    ...session,
    game_count: Number(session.game_count),
  })) as PracticeSessionSummary[]

  return (
    <div className="space-y-6">

      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-800">{copy.games}</h2>
        <div className="flex items-center gap-2">
          <Link
            href={`/dashboard/bulk-create?lang=${locale}`}
            className="bg-blue-600 hover:bg-blue-700 text-white font-medium px-4 py-2.5 rounded-xl transition-colors duration-200"
          >
            {copy.importList}
          </Link>
          <Link
            href={`/dashboard/create?lang=${locale}`}
            className="bg-green-600 hover:bg-green-700 text-white font-medium px-4 py-2.5 rounded-xl transition-colors duration-200"
          >
            {copy.newGame}
          </Link>
        </div>
      </div>

      {/* Tabs + content */}
      <DashboardTabs
        tab={tab}
        sort={sort}
        q={q}
        language={language}
        game_type={game_type}
        target_age={target_age}
        my_language={my_language}
        my_game_type={my_game_type}
        created_from={created_from}
        created_to={created_to}
        myGames={myGames || []}
        publicGames={publicGames || []}
        practiceSessions={practiceSessions}
        gamesUsed={gamesUsed}
        gamesRemaining={gamesRemaining}
        isAtLimit={isAtLimit}
        page={page}
        hasMoreMyGames={hasMoreMyGames}
        hasMorePublicGames={hasMorePublicGames}
        locale={locale}
      />
    </div>
  )
}
