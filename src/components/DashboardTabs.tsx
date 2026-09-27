'use client'

import { useState } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import Link from 'next/link'
import CopyLinkButton from './CopyLinkButton'
import DeleteGameButton from './DeleteGameButton'
import TogglePublicButton from './TogglePublicButton'
import EditGameButton from './EditGameButton';
import { MAX_RECOMMENDED_AGE, MIN_RECOMMENDED_AGE } from '@/lib/constants'

interface Game {
  id: string
  title: string
  subject: string
  game_type: string
  translation_language: string
  is_public: boolean
  created_at: string
  user_id: string
  target_age: number | null
  play_count: number
}

interface Props {
  tab: string
  sort: string
  q: string
  language: string
  game_type: string
  target_age: string
  myGames: Game[]
  publicGames: Game[]
  gameCount: number
  gamesRemaining: number
  isAtLimit: boolean
  page: number
  hasMoreMyGames: boolean
  hasMorePublicGames: boolean
}

const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest first' },
  { value: 'oldest', label: 'Oldest first' },
  { value: 'title_az', label: 'Title A→Z' },
  { value: 'title_za', label: 'Title Z→A' },
]

const LANGUAGE_OPTIONS = ['Hebrew', 'Arabic', 'Russian', 'French', 'Spanish']
const GAME_TYPE_OPTIONS = [
  { value: 'word_scramble', label: 'Word Scramble' },
  { value: 'matching_cards', label: 'Matching Cards' },
  { value: 'quiz', label: 'Quiz' },
  { value: 'fill_blank', label: 'Complete the Missing Word' }
]

export default function DashboardTabs({
  tab, sort, q, language, game_type, target_age, myGames, publicGames,
  gameCount, gamesRemaining, isAtLimit, page, hasMoreMyGames, hasMorePublicGames
}: Props) {
  const router = useRouter()
  const pathname = usePathname()

  const [searchInput, setSearchInput] = useState(q)
  const [selectedLanguage, setSelectedLanguage] = useState(language)
  const [selectedType, setSelectedType] = useState(game_type)
  const [selectedAge, setSelectedAge] = useState(target_age)
  const currentPage = Number(page) || 1

  function buildUrl(overrides: Record<string, string>, nextPage = 1) {
    const params = new URLSearchParams()
    params.set('tab', overrides.tab ?? tab)
    params.set('sort', overrides.sort ?? sort)
    params.set('q', overrides.q ?? q)
    params.set('language', overrides.language ?? language)
    params.set('game_type', overrides.game_type ?? game_type)
    params.set('target_age', overrides.target_age ?? target_age)
    params.set('page', String(overrides.page ?? nextPage))
    return `${pathname}?${params.toString()}`
  }

  function handleSearch() {
    router.push(buildUrl({ tab: 'public', q: searchInput, language: selectedLanguage, game_type: selectedType, target_age: selectedAge }, 1))
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'Enter') handleSearch()
  }

  return (
    <div className="w-full space-y-5">

      {/* ── Tab switcher ── */}
      <div id="tab-switcher" className="flex gap-1 bg-gray-100 p-1 rounded-2xl w-fit">
        <button
          id="tab-my-games"
          onClick={() => {
            router.push(buildUrl({ tab: 'my' }, 1))
          }}
          className={`px-5 py-2 rounded-xl text-sm font-semibold transition-colors ${
            tab === 'my'
              ? 'bg-white text-green-700 shadow-sm'
              : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          My Games
        </button>
        <button
          id="tab-public-games"
          onClick={() => {
            router.push(buildUrl({ tab: 'public' }, 1))
          }}
          className={`px-5 py-2 rounded-xl text-sm font-semibold transition-colors ${
            tab === 'public'
              ? 'bg-white text-green-700 shadow-sm'
              : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          Public Games
        </button>
      </div>

      {/* ── MY GAMES TAB ── */}
      {tab === 'my' && (
        <div id="my-games-panel" className="w-full space-y-4">

            {/* ── Freemium counter ── */}
            <div
            id="freemium-counter"
            className={`rounded-2xl px-5 py-4 flex items-center justify-between ${
                isAtLimit
                ? 'bg-red-50 border border-red-200'
                : gamesRemaining <= 3
                ? 'bg-yellow-50 border border-yellow-200'
                : 'bg-green-50 border border-green-200'
            }`}
            >
            <div>
                <p className={`font-semibold text-sm ${
                isAtLimit ? 'text-red-700' : gamesRemaining <= 3 ? 'text-yellow-700' : 'text-green-700'
                }`}>
                {isAtLimit
                    ? 'You have reached the free limit'
                    : `${gamesRemaining} free game${gamesRemaining !== 1 ? 's' : ''} remaining`}
                </p>
                <p className="text-xs text-gray-400 mt-0.5">
                {gameCount}/10 free games used
                </p>
            </div>

            {/* Progress bar inside counter */}
            <div className="w-24 bg-gray-200 rounded-full h-2 ml-4">
                <div
                className={`h-2 rounded-full transition-all ${
                    isAtLimit ? 'bg-red-500' : gamesRemaining <= 3 ? 'bg-yellow-500' : 'bg-green-500'
                }`}
                style={{ width: `${(gameCount / 10) * 100}%` }}
                />
            </div>
            </div>

            {/* ── Upgrade prompt (shown only when at limit) ── */}
            {isAtLimit && (
            <div
                id="upgrade-prompt"
                className="bg-white rounded-2xl border-2 border-green-200 p-6 text-center space-y-3"
            >
                <p className="text-3xl">🚀</p>
                <p className="font-bold text-gray-800">Want to create more games?</p>
                <p className="text-sm text-gray-500">
                You have used all 10 free games. Upgrade to create unlimited games.
                </p>
                <button
                id="upgrade-button"
                disabled
                className="w-full bg-green-600 text-white font-semibold py-3 rounded-xl opacity-50 cursor-not-allowed"
                >
                Upgrade — Coming Soon
                </button>
            </div>
            )}

            {/* Sort controls - hidden when at limit*/}
            {!isAtLimit && (
                <div id="sort-controls" className="flex items-center gap-2 flex-wrap">
                    <span className="text-sm text-gray-500 font-medium">Sort by:</span>
                    {SORT_OPTIONS.map(option => (
                    <button
                        key={option.value}
                        id={`sort-${option.value}`}
                        onClick={() => {
                        router.push(buildUrl({ sort: option.value }, 1))
                        }}
                        className={`text-sm px-3 py-1.5 rounded-lg font-medium transition-colors ${
                        sort === option.value
                            ? 'bg-green-600 text-white'
                            : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                        }`}
                    >
                        {option.label}
                    </button>
                    ))}
                </div>
            )}

          {/* Games grid */}
          {myGames.length > 0 ? (
            <>
              <div id="my-games-grid" className="w-full grid gap-3 sm:gap-4 grid-cols-1 sm:grid-cols-2 overflow-hidden">
                {myGames.map(game => (
                  <GameCard
                    key={game.id}
                    game={game}
                    showControls
                  />
                ))}
              </div>
              {hasMoreMyGames && (
                <div className="flex justify-center pt-2">
                  <button
                    type="button"
                    onClick={() => router.push(buildUrl({}, currentPage + 1))}
                    className="rounded-xl border border-green-200 bg-green-50 px-4 py-2 text-sm font-semibold text-green-700 transition-colors hover:bg-green-100"
                  >
                    Load more
                  </button>
                </div>
              )}
            </>
          ) : (
            <EmptyState />
          )}
        </div>
      )}

      {/* ── PUBLIC GAMES TAB ── */}
      {tab === 'public' && (
        <div id="public-games-panel" className="w-full space-y-4">

          {/* Search filters */}
          <div id="search-filters" className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 space-y-3">

            {/* Text search */}
            <div className="flex flex-wrap items-center gap-2">
              <input
                id="search-input"
                type="text"
                value={searchInput}
                onChange={e => setSearchInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Search by title..."
                className="flex-1 min-w-[220px] border border-gray-200 rounded-xl px-4 py-2.5 text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
              />
              <button
                id="search-button"
                onClick={handleSearch}
                className="bg-green-600 hover:bg-green-700 text-white font-semibold px-4 py-2.5 rounded-xl text-sm transition-colors shadow"
              >
                Search
              </button>
              {(q || language || game_type || target_age) && (
                <button
                  id="clear-filters"
                  onClick={() => {
                    setSearchInput('')
                    setSelectedLanguage('')
                    setSelectedType('')
                    setSelectedAge('')
                    router.push(buildUrl({ tab: 'public', q: '', language: '', game_type: '', target_age: '' }, 1))
                  }}
                  className="bg-red-50 hover:bg-red-100 text-red-600 font-medium px-3 py-2.5 rounded-xl text-sm transition-colors border border-red-200"
                >
                  Clear filters
                </button>
              )}
            </div>

            {/* Filter row */}
            <div className="flex gap-2 flex-wrap">
              {/* Language filter */}
              <select
                id="language-filter"
                value={selectedLanguage}
                onChange={e => setSelectedLanguage(e.target.value)}
                className="border border-gray-200 rounded-xl px-3 py-2 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-green-500"
              >
                <option value="">All languages</option>
                {LANGUAGE_OPTIONS.map(l => (
                  <option key={l} value={l}>{l}</option>
                ))}
              </select>

              {/* Recommended age filter */}
              <select
                id="target-age-filter"
                value={selectedAge}
                onChange={e => setSelectedAge(e.target.value)}
                className="border border-gray-200 rounded-xl px-3 py-2 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-green-500"
              >
                <option value="">All ages</option>
                {Array.from(
                  { length: MAX_RECOMMENDED_AGE - MIN_RECOMMENDED_AGE + 1 },
                  (_, index) => MIN_RECOMMENDED_AGE + index
                ).map(age => (
                  <option key={age} value={age}>Age {age}</option>
                ))}
              </select>

              {/* Game type filter */}
              <select
                id="game-type-filter"
                value={selectedType}
                onChange={e => setSelectedType(e.target.value)}
                className="border border-gray-200 rounded-xl px-3 py-2 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-green-500"
              >
                <option value="">All types</option>
                {GAME_TYPE_OPTIONS.map(t => (
                  <option key={t.value} value={t.value}>{t.label}</option>
                ))}
              </select>

            </div>
          </div>

          {/* Public games grid */}
          {publicGames.length > 0 ? (
            <>
              <div id="public-games-grid" className="w-full grid gap-3 sm:gap-4 grid-cols-1 sm:grid-cols-2 overflow-hidden">
                {publicGames.map(game => (
                  <GameCard
                    key={game.id}
                    game={game}
                    showControls={false}
                  />
                ))}
              </div>
              {hasMorePublicGames && (
                <div className="flex justify-center pt-2">
                  <button
                    type="button"
                    onClick={() => router.push(buildUrl({}, currentPage + 1))}
                    className="rounded-xl border border-green-200 bg-green-50 px-4 py-2 text-sm font-semibold text-green-700 transition-colors hover:bg-green-100"
                  >
                    Load more
                  </button>
                </div>
              )}
            </>
          ) : (
            <div id="no-public-games" className="text-center py-16 bg-white rounded-2xl border border-dashed border-gray-200">
              <p className="text-4xl mb-3">🔍</p>
              <p className="text-gray-500">No public games found</p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

// ── Game card ────────────────────────────────────────────────────
function GameCard({ game, showControls }: { game: Game; showControls: boolean }) {
  return (
    <div
      id={`game-card-${game.id}`}
      className="w-full bg-white rounded-2xl shadow-sm border border-gray-100 p-3 sm:p-5 space-y-3 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h3 id={`game-title-${game.id}`} className="font-semibold text-gray-800 truncate">{game.title}</h3>
          <p id={`game-subject-${game.id}`} className="text-sm text-gray-500 truncate">{game.subject}</p>
        </div>
        <div className="flex flex-col items-end gap-1 shrink-0">
          <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded-full font-medium whitespace-nowrap">
            {game.game_type.replace('_', ' ')}
          </span>
          <span className="text-xs bg-blue-50 text-blue-600 px-2 py-1 rounded-full font-medium">
            {game.translation_language}
          </span>
          {game.target_age !== null && (
            <span className="text-xs bg-purple-50 text-purple-700 px-2 py-1 rounded-full font-medium">
              Age {game.target_age}
            </span>
          )}
        </div>
      </div>

      <p id={`game-date-${game.id}`} className="text-xs text-gray-400">
        {new Date(game.created_at).toLocaleDateString('en-IL', {
          day: 'numeric', month: 'short', year: 'numeric'
        })}
      </p>

      {!showControls && (
        <p id={`game-plays-${game.id}`} className="text-xs font-medium text-gray-500">
          ▶ Played {game.play_count ?? 0} {(game.play_count ?? 0) === 1 ? 'time' : 'times'}
        </p>
      )}

      {/* Action buttons */}
      <div id={`game-actions-${game.id}`} className="flex gap-2 pt-1 flex-wrap">
        <Link
          href={`/play/${game.id}`}
          className="flex-1 text-center text-sm bg-green-50 hover:bg-green-100 text-green-700 font-medium px-3 py-2 rounded-lg transition-colors"
        >
          Play
        </Link>
        <CopyLinkButton gameId={game.id} />
        {showControls && (
          <>
            <EditGameButton gameId={game.id} />
            <TogglePublicButton gameId={game.id} isPublic={game.is_public} targetAge={game.target_age} />
            <DeleteGameButton gameId={game.id} />
          </>
        )}
      </div>
    </div>
  )
}

// ── Empty state ──────────────────────────────────────────────────
function EmptyState() {
  return (
    <div id="empty-state" className="text-center py-20 bg-white rounded-2xl border border-dashed border-gray-200">
      <p className="text-5xl mb-4">🎮</p>
      <h3 className="text-lg font-semibold text-gray-700">No games yet</h3>
      <p className="text-gray-400 mt-1 mb-6">Create your first word scramble game</p>
      <Link
        href="/dashboard/create"
        className="bg-green-600 hover:bg-green-700 text-white font-medium px-6 py-3 rounded-xl transition-colors"
      >
        Create First Game
      </Link>
    </div>
  )
}
