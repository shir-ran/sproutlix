import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import CopyLinkButton from '@/components/CopyLinkButton'
import DeleteGameButton from '@/components/DeleteGameButton'
import TogglePublicButton from '@/components/TogglePublicButton'
import DashboardTabs from '../../components/DashboardTabs'

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string; sort?: string; q?: string; language?: string; game_type?: string }>
}) {
  const params = await searchParams
  const tab = params.tab ?? 'my'
  const sort = params.sort ?? 'newest'
  const q = params.q ?? ''
  const language = params.language ?? ''
  const game_type = params.game_type ?? ''

  console.log('Received searchParams:', { tab, sort, q, language, game_type })

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  // ── My Games query ──
  let myGamesQuery = supabase
    .from('games')
    .select('*')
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

  const { data: myGames } = await myGamesQuery

  // ── Public Games query ──
  let publicQuery = supabase
    .from('games')
    .select('*')
    .eq('is_public', true)
    .neq('user_id', user!.id)
    .order('created_at', { ascending: false })

  if (q) publicQuery = publicQuery.ilike('title', `%${q}%`)
  if (language) publicQuery = publicQuery.eq('translation_language', language)
  if (game_type) publicQuery = publicQuery.eq('game_type', game_type)

  const { data: publicGames, error: publicError } = await publicQuery

  console.log('Public games query params:', { q, language, game_type })
  console.log('Public games result:', publicGames)
  console.log('Public games error:', publicError)

  return (
    <div className="space-y-6">

      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-800">Games</h2>
        <Link
          href="/dashboard/create"
          className="bg-green-600 hover:bg-green-700 text-white font-medium px-5 py-2.5 rounded-xl transition-colors duration-200"
        >
          + New Game
        </Link>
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
      />
    </div>
  )
}