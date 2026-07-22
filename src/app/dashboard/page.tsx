import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import CopyLinkButton from '@/components/CopyLinkButton'
import DeleteGameButton from '@/components/DeleteGameButton'
import TogglePublicButton from '@/components/TogglePublicButton'
import DashboardTabs from '../../components/DashboardTabs'
import { FREE_GAME_LIMIT } from '@/lib/constants'

const PAGE_SIZE = 12

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string; sort?: string; q?: string; language?: string; game_type?: string; page?: string }>
}) {
  const params = await searchParams
  const tab = params.tab ?? 'my'
  const sort = params.sort ?? 'newest'
  const q = params.q ?? ''
  const language = params.language ?? ''
  const game_type = params.game_type ?? ''
  const page = Math.max(1, Number(params.page ?? '1') || 1)
  const start = (page - 1) * PAGE_SIZE
  const end = start + PAGE_SIZE - 1

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  // ── My Games query ──
  let myGamesQuery = supabase
    .from('games')
    .select('*', { count: 'exact' })
    .eq('user_id', user!.id)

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

  // Read lifetime game count from profiles table (never decremented on delete)
  const { data: profile } = await supabase
    .from('profiles')
    .select('games_created_total')
    .eq('id', user!.id)
    .single()

  const gameCount = profile?.games_created_total ?? 0
  const gamesRemaining = Math.max(0, FREE_GAME_LIMIT - gameCount)
  const isAtLimit = gameCount >= FREE_GAME_LIMIT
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

  const { data: publicGames, count: publicGamesCount } = await publicQuery.range(start, end)
  const hasMorePublicGames = (publicGamesCount ?? 0) > page * PAGE_SIZE

  return (
    <div className="space-y-6">

      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-800">Games</h2>
        <div className="flex items-center gap-2">
          <Link
            href="/dashboard/bulk-create"
            className="bg-blue-600 hover:bg-blue-700 text-white font-medium px-4 py-2.5 rounded-xl transition-colors duration-200"
          >
            Import list
          </Link>
          <Link
            href="/dashboard/create"
            className="bg-green-600 hover:bg-green-700 text-white font-medium px-4 py-2.5 rounded-xl transition-colors duration-200"
          >
            New Game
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
        myGames={myGames || []}
        publicGames={publicGames || []}
        gameCount={gameCount}
        gamesRemaining={gamesRemaining}
        isAtLimit={isAtLimit}
        page={page}
        hasMoreMyGames={hasMoreMyGames}
        hasMorePublicGames={hasMorePublicGames}
      />
    </div>
  )
}