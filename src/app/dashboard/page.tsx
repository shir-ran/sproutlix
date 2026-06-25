import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import CopyLinkButton from '@/components/CopyLinkButton'
import DeleteGameButton from '@/components/DeleteGameButton'

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const { data: games } = await supabase
    .from('games')
    .select('*')
    .eq('user_id', user!.id)
    .order('created_at', { ascending: false })

  return (
    <div className="space-y-8">

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">My Games</h2>
          <p className="text-gray-500 mt-1">
            Create and share word games with your kids
          </p>
        </div>
        <Link
          href="/dashboard/create"
          className="bg-green-600 hover:bg-green-700 text-white font-medium px-5 py-2.5 rounded-xl transition-colors duration-200"
        >
          + New Game
        </Link>
      </div>

      {/* Games List */}
      {games && games.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2">
          {games.map((game) => (
            <div
              key={game.id}
              className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 space-y-3 hover:shadow-md transition-shadow"
            >
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-semibold text-gray-800">{game.title}</h3>
                  <p className="text-sm text-gray-500">{game.subject}</p>
                </div>
                <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded-full font-medium">
                  {game.game_type.replace('_', ' ')}
                </span>
              </div>

              <p className="text-xs text-gray-400">
                {new Date(game.created_at).toLocaleDateString('en-IL', {
                  day: 'numeric',
                  month: 'short',
                  year: 'numeric',
                })}
              </p>

              <div className="flex gap-2 pt-1">
                <Link
                  href={`/play/${game.id}`}
                  className="flex-1 text-center text-sm bg-green-50 hover:bg-green-100 text-green-700 font-medium px-3 py-2 rounded-lg transition-colors"
                >
                  Play
                </Link>
                <CopyLinkButton gameId={game.id} />
                <DeleteGameButton gameId={game.id} />
              </div>
            </div>
          ))}
        </div>
      ) : (
        /* Empty State */
        <div className="text-center py-20 bg-white rounded-2xl border border-dashed border-gray-200">
          <p className="text-5xl mb-4">🎮</p>
          <h3 className="text-lg font-semibold text-gray-700">No games yet</h3>
          <p className="text-gray-400 mt-1 mb-6">
            Create your first word scramble game for your child
          </p>
          <Link
            href="/dashboard/create"
            className="bg-green-600 hover:bg-green-700 text-white font-medium px-6 py-3 rounded-xl transition-colors"
          >
            Create First Game
          </Link>
        </div>
      )}
    </div>
  )
}