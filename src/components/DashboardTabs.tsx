'use client'

import { useEffect, useRef, useState } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import Link from 'next/link'
import CopyLinkButton from './CopyLinkButton'
import DeleteGameButton from './DeleteGameButton'
import TogglePublicButton from './TogglePublicButton'
import EditGameButton from './EditGameButton';
import PracticeSessionBuilder from './PracticeSessionBuilder'
import PracticeSessionsPanel, { type PracticeSessionSummary } from './PracticeSessionsPanel'
import { INITIAL_GAME_QUOTA, MAX_RECOMMENDED_AGE, MIN_RECOMMENDED_AGE } from '@/lib/constants'
import type { AppLocale } from '@/lib/site-language'
import { DEFAULT_LEARNING_LANGUAGE, getLearningLanguageLabel, isLearningLanguage, LEARNING_LANGUAGES } from '@/lib/learning-languages'

interface Game {
  id: string
  title: string
  subject: string
  game_type: string
  learning_language: string | null
  translation_language: string
  is_public: boolean
  created_at: string
  user_id: string
  target_age: number | null
  play_count: number
  completion_count: number
  last_completed_at: string | null
}

interface Props {
  tab: string
  sort: string
  q: string
  language: string
  game_type: string
  target_age: string
  my_language: string
  my_game_type: string
  created_from: string
  created_to: string
  myGames: Game[]
  publicGames: Game[]
  practiceSessions: PracticeSessionSummary[]
  gamesUsed: number
  gamesRemaining: number
  isAtLimit: boolean
  page: number
  hasMoreMyGames: boolean
  hasMorePublicGames: boolean
  locale: AppLocale
}

const SORT_OPTIONS = [
  'newest', 'oldest', 'title_az', 'title_za',
]

const LANGUAGE_OPTIONS = ['Hebrew', 'Arabic', 'Russian', 'French', 'Spanish']
const GAME_TYPE_OPTIONS = ['word_scramble', 'matching_cards', 'quiz', 'fill_blank']

const COPY = {
  en: {
    myGames: 'My Games', publicGames: 'Public Games', practiceSessions: 'Practice Sessions', limit: 'You have used your initial game quota',
    remaining: (count: number) => `${count} game credit${count !== 1 ? 's' : ''} remaining`,
    used: (count: number) => `${count}/${INITIAL_GAME_QUOTA} game credits used`, quotaTitle: 'Need more games during the beta?',
    quotaText: `You have used all ${INITIAL_GAME_QUOTA} game credits. Write me a feedback about your experience and I will award you more credits.`, quotaAction: 'Request more beta games',
    sortBy: 'Sort by:', sorts: ['Newest first', 'Oldest first', 'Title A→Z', 'Title Z→A'], loadMore: 'Load more',
    searchPlaceholder: 'Search by title...', search: 'Search', clear: 'Clear filters', allLanguages: 'All languages',
    languages: ['Hebrew', 'Arabic', 'Russian', 'French', 'Spanish'], allAges: 'All ages', age: (age: number) => `Age ${age}`,
    allTypes: 'All types', types: ['Word Scramble', 'Matching Cards', 'Quiz', 'Complete the Missing Word'],
    noPublic: 'No public games found', played: (count: number) => `▶ Played ${count} ${count === 1 ? 'time' : 'times'}`,
    play: 'Play', emptyTitle: 'No games yet', emptyText: 'Create your first language practice game', createFirst: 'Create First Game',
    completedRecently: 'Played through to the end recently 🎉', createNext: 'New list, same setup',
    selectForPractice: 'Add to practice session', selected: (count: number) => `${count} selected`,
    createPractice: 'Create practice session', selectMore: 'Select at least one game', clearSelection: 'Clear',
    selectAllShown: 'Select all games shown',
    filterMyGames: 'Filter my games', applyFilters: 'Apply filters', noMyGames: 'No games match these filters',
    targetLanguage: 'Target language', gameType: 'Game type', allLearningLanguages: 'All target languages', createdFrom: 'Created from', createdTo: 'Created through',
  },
  he: {
    myGames: 'המשחקים שלי', publicGames: 'משחקים ציבוריים', practiceSessions: 'תרגולים שיצרתי', limit: 'ניצלתם את מכסת המשחקים הראשונית',
    remaining: (count: number) => `נותרו ${count} קרדיטים למשחקים`, used: (count: number) => `${count}/${INITIAL_GAME_QUOTA} קרדיטים נוצלו`,
    quotaTitle: 'צריכים משחקים נוספים בתקופת הבטא?', quotaText: `ניצלתם את כל ${INITIAL_GAME_QUOTA} הקרדיטים. כתבו לי משוב קצר על ההתנסות שלכם עם האתר והמשחקים ואעניק לכם עוד קרדיטים.`,
    quotaAction: 'בקשת משחקי בטא נוספים', sortBy: 'מיון:', sorts: ['החדשים ביותר', 'הישנים ביותר', 'כותרת א׳–ת׳', 'כותרת ת׳–א׳'],
    loadMore: 'טעינת משחקים נוספים', searchPlaceholder: 'חיפוש לפי כותרת...', search: 'חיפוש', clear: 'ניקוי מסננים',
    allLanguages: 'כל השפות', languages: ['עברית', 'ערבית', 'רוסית', 'צרפתית', 'ספרדית'], allAges: 'כל הגילים',
    age: (age: number) => `גיל ${age}`, allTypes: 'כל הסוגים', types: ['ערבוב אותיות', 'קלפים תואמים', 'חידון', 'השלמת המילה החסרה'],
    noPublic: 'לא נמצאו משחקים ציבוריים', played: (count: number) => `▶ שוחק ${count} פעמים`, play: 'משחק',
    emptyTitle: 'עדיין אין משחקים', emptyText: 'צרו את משחק תרגול השפה הראשון שלכם', createFirst: 'יצירת משחק ראשון',
    completedRecently: 'המשחק הושלם לאחרונה 🎉', createNext: 'רשימה חדשה, אותן הגדרות',
    selectForPractice: 'הוספה לתרגול להיום', selected: (count: number) => `${count} נבחרו`,
    createPractice: 'יצירת תרגול להיום', selectMore: 'יש לבחור לפחות משחק אחד', clearSelection: 'ניקוי',
    selectAllShown: 'בחירת כל המשחקים המוצגים',
    filterMyGames: 'סינון המשחקים שלי', applyFilters: 'הפעלת מסננים', noMyGames: 'לא נמצאו משחקים שמתאימים למסננים',
    targetLanguage: 'שפת לימוד', gameType: 'סוג משחק', allLearningLanguages: 'כל שפות הלימוד', createdFrom: 'נוצר מתאריך', createdTo: 'נוצר עד תאריך',
  },
}

export default function DashboardTabs({
  tab, sort, q, language, game_type, target_age, myGames, publicGames, practiceSessions,
  my_language, my_game_type, created_from, created_to,
  gamesUsed, gamesRemaining, isAtLimit, page, hasMoreMyGames, hasMorePublicGames, locale
}: Props) {
  const router = useRouter()
  const pathname = usePathname()
  const copy = COPY[locale]

  const [searchInput, setSearchInput] = useState(q)
  const [selectedLanguage, setSelectedLanguage] = useState(language)
  const [selectedType, setSelectedType] = useState(game_type)
  const [selectedAge, setSelectedAge] = useState(target_age)
  const [selectedMyLanguage, setSelectedMyLanguage] = useState(my_language)
  const [selectedMyType, setSelectedMyType] = useState(my_game_type)
  const [selectedCreatedFrom, setSelectedCreatedFrom] = useState(created_from)
  const [selectedCreatedTo, setSelectedCreatedTo] = useState(created_to)
  const [selectedGameIds, setSelectedGameIds] = useState<string[]>([])
  const [showPracticeBuilder, setShowPracticeBuilder] = useState(false)
  const selectAllRef = useRef<HTMLInputElement>(null)
  const currentPage = Number(page) || 1
  const selectedGames = myGames.filter((game) => selectedGameIds.includes(game.id))
  const allShownSelected = myGames.length > 0 && selectedGames.length === myGames.length

  useEffect(() => {
    if (selectAllRef.current) {
      selectAllRef.current.indeterminate = selectedGames.length > 0 && !allShownSelected
    }
  }, [allShownSelected, selectedGames.length])

  function togglePracticeGame(gameId: string) {
    setSelectedGameIds((current) => {
      if (current.includes(gameId)) return current.filter((id) => id !== gameId)
      return [...current, gameId]
    })
  }

  function toggleAllShownGames() {
    const shownIds = new Set(myGames.map((game) => game.id))
    setSelectedGameIds((current) => allShownSelected
      ? current.filter((id) => !shownIds.has(id))
      : [...new Set([...current, ...shownIds])]
    )
  }

  function buildUrl(overrides: Record<string, string>, nextPage = 1) {
    const params = new URLSearchParams()
    params.set('lang', locale)
    params.set('tab', overrides.tab ?? tab)
    params.set('sort', overrides.sort ?? sort)
    params.set('q', overrides.q ?? q)
    params.set('language', overrides.language ?? language)
    params.set('game_type', overrides.game_type ?? game_type)
    params.set('target_age', overrides.target_age ?? target_age)
    params.set('my_language', overrides.my_language ?? my_language)
    params.set('my_game_type', overrides.my_game_type ?? my_game_type)
    params.set('created_from', overrides.created_from ?? created_from)
    params.set('created_to', overrides.created_to ?? created_to)
    params.set('page', String(overrides.page ?? nextPage))
    return `${pathname}?${params.toString()}`
  }

  function handleSearch() {
    router.push(buildUrl({ tab: 'public', q: searchInput, language: selectedLanguage, game_type: selectedType, target_age: selectedAge }, 1))
  }

  function handleMyGamesFilter() {
    router.push(buildUrl({
      tab: 'my',
      my_language: selectedMyLanguage,
      my_game_type: selectedMyType,
      created_from: selectedCreatedFrom,
      created_to: selectedCreatedTo,
    }, 1))
  }

  function clearMyGamesFilters() {
    setSelectedMyLanguage('')
    setSelectedMyType('')
    setSelectedCreatedFrom('')
    setSelectedCreatedTo('')
    router.push(buildUrl({ tab: 'my', my_language: '', my_game_type: '', created_from: '', created_to: '' }, 1))
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key !== 'Enter') return

    e.preventDefault()
    // Enter confirms an IME candidate for languages such as Korean; waiting prevents a search with incomplete composed text, while keyCode 229 covers Safari's event-ordering fallback.
    if (e.nativeEvent.isComposing || e.nativeEvent.keyCode === 229) return

    handleSearch()
  }

  return (
    <div className="w-full space-y-5">

      {/* ── Tab switcher ── */}
      {/* These controls change the URL, so real links preserve navigation semantics, browser history, and open-in-new-tab behavior. */}
      <nav id="tab-switcher" aria-label={locale === 'he' ? 'חלקי הדשבורד' : 'Dashboard sections'} className="flex max-w-full gap-1 overflow-x-auto rounded-2xl bg-gray-100 p-1">
        <Link
          id="tab-my-games"
          href={buildUrl({ tab: 'my' }, 1)}
          aria-current={tab === 'my' ? 'page' : undefined}
          className={`shrink-0 px-5 py-2 rounded-xl text-sm font-semibold transition-colors ${
            tab === 'my'
              ? 'bg-white text-green-700 shadow-sm'
              : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          {copy.myGames}
        </Link>
        <Link
          id="tab-practice-sessions"
          href={buildUrl({ tab: 'practice' }, 1)}
          aria-current={tab === 'practice' ? 'page' : undefined}
          className={`shrink-0 px-5 py-2 rounded-xl text-sm font-semibold transition-colors ${
            tab === 'practice'
              ? 'bg-white text-blue-700 shadow-sm'
              : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          {copy.practiceSessions}
        </Link>
        <Link
          id="tab-public-games"
          href={buildUrl({ tab: 'public' }, 1)}
          aria-current={tab === 'public' ? 'page' : undefined}
          className={`shrink-0 px-5 py-2 rounded-xl text-sm font-semibold transition-colors ${
            tab === 'public'
              ? 'bg-white text-green-700 shadow-sm'
              : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          {copy.publicGames}
        </Link>
      </nav>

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
                    ? copy.limit
                    : copy.remaining(gamesRemaining)}
                </p>
                <p className="text-xs text-gray-400 mt-0.5">
                {copy.used(gamesUsed)}
                </p>
            </div>

            {/* Progress bar inside counter */}
            <div className="w-24 bg-gray-200 rounded-full h-2 ml-4">
                <div
                className={`h-2 rounded-full transition-all ${
                    isAtLimit ? 'bg-red-500' : gamesRemaining <= 3 ? 'bg-yellow-500' : 'bg-green-500'
                }`}
                style={{ width: `${Math.min(100, (gamesUsed / INITIAL_GAME_QUOTA) * 100)}%` }}
                />
            </div>
            </div>

            {/* ── Beta quota prompt (shown only when at limit) ── */}
            {isAtLimit && (
            <div
                id="beta-quota-prompt"
                className="bg-white rounded-2xl border-2 border-green-200 p-6 text-center space-y-3"
            >
                <p className="text-3xl">🚀</p>
                <p className="font-bold text-gray-800">{copy.quotaTitle}</p>
                <p className="text-sm text-gray-500">
                {copy.quotaText}
                </p>
                <a
                id="request-beta-quota-button"
                href="mailto:shir.ran.s@gmail.com?subject=Sproutlix%20beta%20game%20quota"
                className="block w-full bg-green-600 hover:bg-green-700 text-white font-semibold py-3 rounded-xl transition-colors"
                >
                {copy.quotaAction}
                </a>
            </div>
            )}

            {/* Sort controls - hidden when at limit*/}
            {!isAtLimit && (
                <div id="sort-controls" className="flex items-center gap-2 flex-wrap">
                    <span className="text-sm text-gray-500 font-medium">{copy.sortBy}</span>
                    {SORT_OPTIONS.map((option, index) => (
                    <button
                        key={option}
                        id={`sort-${option}`}
                        onClick={() => {
                        router.push(buildUrl({ sort: option }, 1))
                        }}
                        className={`text-sm px-3 py-1.5 rounded-lg font-medium transition-colors ${
                        sort === option
                            ? 'bg-green-600 text-white'
                            : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                        }`}
                    >
                        {copy.sorts[index]}
                    </button>
                    ))}
                </div>
            )}

          <div id="my-games-filters" className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">
            <p className="mb-3 text-sm font-bold text-gray-700">{copy.filterMyGames}</p>
            <div className="flex flex-wrap items-end gap-3">
              <label className="flex min-w-44 flex-1 flex-col gap-1 text-xs font-semibold text-gray-500">
                {copy.targetLanguage}
                <select
                  id="my-language-filter"
                  value={selectedMyLanguage}
                  onChange={(event) => setSelectedMyLanguage(event.target.value)}
                  className="rounded-xl border border-gray-200 px-3 py-2.5 text-sm font-normal text-gray-700 focus:outline-none focus:ring-2 focus:ring-green-500"
                >
                  <option value="">{copy.allLearningLanguages}</option>
                  {LEARNING_LANGUAGES.map((learningLanguage) => (
                    <option key={learningLanguage} value={learningLanguage}>{getLearningLanguageLabel(learningLanguage, locale)}</option>
                  ))}
                </select>
              </label>

              <label className="flex min-w-44 flex-1 flex-col gap-1 text-xs font-semibold text-gray-500">
                {copy.gameType}
                <select
                  id="my-game-type-filter"
                  value={selectedMyType}
                  onChange={(event) => setSelectedMyType(event.target.value)}
                  className="rounded-xl border border-gray-200 px-3 py-2.5 text-sm font-normal text-gray-700 focus:outline-none focus:ring-2 focus:ring-green-500"
                >
                  <option value="">{copy.allTypes}</option>
                  {GAME_TYPE_OPTIONS.map((type, index) => (
                    <option key={type} value={type}>{copy.types[index]}</option>
                  ))}
                </select>
              </label>

              <label className="flex min-w-40 flex-1 flex-col gap-1 text-xs font-semibold text-gray-500">
                {copy.createdFrom}
                <input
                  id="my-created-from-filter"
                  type="date"
                  value={selectedCreatedFrom}
                  max={selectedCreatedTo || undefined}
                  onChange={(event) => setSelectedCreatedFrom(event.target.value)}
                  className="rounded-xl border border-gray-200 px-3 py-2 text-sm font-normal text-gray-700 focus:outline-none focus:ring-2 focus:ring-green-500"
                />
              </label>

              <label className="flex min-w-40 flex-1 flex-col gap-1 text-xs font-semibold text-gray-500">
                {copy.createdTo}
                <input
                  id="my-created-to-filter"
                  type="date"
                  value={selectedCreatedTo}
                  min={selectedCreatedFrom || undefined}
                  onChange={(event) => setSelectedCreatedTo(event.target.value)}
                  className="rounded-xl border border-gray-200 px-3 py-2 text-sm font-normal text-gray-700 focus:outline-none focus:ring-2 focus:ring-green-500"
                />
              </label>

              <button
                type="button"
                onClick={handleMyGamesFilter}
                className="rounded-xl bg-green-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-green-700"
              >
                {copy.applyFilters}
              </button>
              {(my_language || my_game_type || created_from || created_to) && (
                <button
                  type="button"
                  onClick={clearMyGamesFilters}
                  className="rounded-xl border border-red-200 bg-red-50 px-3 py-2.5 text-sm font-medium text-red-600 transition-colors hover:bg-red-100"
                >
                  {copy.clear}
                </button>
              )}
            </div>
          </div>

          {/* Games grid */}
          {myGames.length > 0 ? (
            <>
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-blue-200 bg-blue-50 px-4 py-3">
                <div>
                  <label className="mb-1 flex cursor-pointer items-center gap-2 text-sm font-bold text-blue-900">
                    <input
                      ref={selectAllRef}
                      type="checkbox"
                      checked={allShownSelected}
                      onChange={toggleAllShownGames}
                      className="h-4 w-4 accent-blue-600"
                    />
                    {copy.selectAllShown}
                  </label>
                  <p className="text-sm font-black text-blue-900">{copy.selected(selectedGames.length)}</p>
                  {selectedGames.length < 1 && <p className="mt-0.5 text-xs text-blue-700">{copy.selectMore}</p>}
                </div>
                <div className="flex items-center gap-2">
                  {selectedGames.length > 0 && (
                    <button type="button" onClick={() => setSelectedGameIds([])} className="px-3 py-2 text-sm font-bold text-blue-700 hover:underline">
                      {copy.clearSelection}
                    </button>
                  )}
                  <button
                    type="button"
                    disabled={selectedGames.length < 1}
                    onClick={() => setShowPracticeBuilder(true)}
                    className="rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    {copy.createPractice}
                  </button>
                </div>
              </div>
              <div id="my-games-grid" className="w-full grid gap-3 sm:gap-4 grid-cols-1 sm:grid-cols-2 overflow-hidden">
                {myGames.map(game => (
                  <GameCard
                    key={game.id}
                    game={game}
                    showControls
                    locale={locale}
                    selectedForPractice={selectedGameIds.includes(game.id)}
                    onTogglePractice={() => togglePracticeGame(game.id)}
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
                    {copy.loadMore}
                  </button>
                </div>
              )}
            </>
          ) : (my_language || my_game_type || created_from || created_to) ? (
            <div className="rounded-2xl border border-dashed border-gray-200 bg-white py-16 text-center">
              <p className="mb-3 text-4xl">🔍</p>
              <p className="text-gray-500">{copy.noMyGames}</p>
              <button type="button" onClick={clearMyGamesFilters} className="mt-4 font-semibold text-green-700 hover:underline">
                {copy.clear}
              </button>
            </div>
          ) : (
            <EmptyState locale={locale} />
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
                placeholder={copy.searchPlaceholder}
                className="flex-1 min-w-[220px] border border-gray-200 rounded-xl px-4 py-2.5 text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
              />
              <button
                id="search-button"
                onClick={handleSearch}
                className="bg-green-600 hover:bg-green-700 text-white font-semibold px-4 py-2.5 rounded-xl text-sm transition-colors shadow"
              >
                {copy.search}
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
                  {copy.clear}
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
                <option value="">{copy.allLanguages}</option>
                {LANGUAGE_OPTIONS.map((l, index) => (
                  <option key={l} value={l}>{copy.languages[index]}</option>
                ))}
              </select>

              {/* Recommended age filter */}
              <select
                id="target-age-filter"
                value={selectedAge}
                onChange={e => setSelectedAge(e.target.value)}
                className="border border-gray-200 rounded-xl px-3 py-2 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-green-500"
              >
                <option value="">{copy.allAges}</option>
                {Array.from(
                  { length: MAX_RECOMMENDED_AGE - MIN_RECOMMENDED_AGE + 1 },
                  (_, index) => MIN_RECOMMENDED_AGE + index
                ).map(age => (
                  <option key={age} value={age}>{copy.age(age)}</option>
                ))}
              </select>

              {/* Game type filter */}
              <select
                id="game-type-filter"
                value={selectedType}
                onChange={e => setSelectedType(e.target.value)}
                className="border border-gray-200 rounded-xl px-3 py-2 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-green-500"
              >
                <option value="">{copy.allTypes}</option>
                {GAME_TYPE_OPTIONS.map((type, index) => (
                  <option key={type} value={type}>{copy.types[index]}</option>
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
                    locale={locale}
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
                    {copy.loadMore}
                  </button>
                </div>
              )}
            </>
          ) : (
            <div id="no-public-games" className="text-center py-16 bg-white rounded-2xl border border-dashed border-gray-200">
              <p className="text-4xl mb-3">🔍</p>
              <p className="text-gray-500">{copy.noPublic}</p>
            </div>
          )}
        </div>
      )}

      {tab === 'practice' && (
        <div id="practice-sessions-panel" className="w-full">
          <PracticeSessionsPanel sessions={practiceSessions} locale={locale} />
        </div>
      )}
      {showPracticeBuilder && (
        <PracticeSessionBuilder
          games={selectedGames.map(({ id, title }) => ({ id, title }))}
          locale={locale}
          onClose={() => {
            setShowPracticeBuilder(false)
            setSelectedGameIds([])
            router.refresh()
          }}
        />
      )}
    </div>
  )
}

// ── Game card ────────────────────────────────────────────────────
function GameCard({
  game,
  showControls,
  locale,
  selectedForPractice = false,
  onTogglePractice,
}: {
  game: Game
  showControls: boolean
  locale: AppLocale
  selectedForPractice?: boolean
  onTogglePractice?: () => void
}) {
  const copy = COPY[locale]
  const typeIndex = GAME_TYPE_OPTIONS.indexOf(game.game_type)
  const gameTypeLabel = typeIndex >= 0 ? copy.types[typeIndex] : game.game_type.replace('_', ' ')
  const languageIndex = LANGUAGE_OPTIONS.indexOf(game.translation_language)
  const languageLabel = languageIndex >= 0 ? copy.languages[languageIndex] : game.translation_language
  const learningLanguage = isLearningLanguage(game.learning_language) ? game.learning_language : DEFAULT_LEARNING_LANGUAGE
  const learningLanguageLabel = getLearningLanguageLabel(learningLanguage, locale)

  return (
    <div
      id={`game-card-${game.id}`}
      className="w-full bg-white rounded-2xl shadow-sm border border-gray-100 p-3 sm:p-5 space-y-3 hover:shadow-md transition-shadow">
      {showControls && onTogglePractice && (
        <label className="flex cursor-pointer items-center gap-2 rounded-xl bg-blue-50 px-3 py-2 text-sm font-bold text-blue-800">
          <input
            type="checkbox"
            checked={selectedForPractice}
            onChange={onTogglePractice}
            className="h-4 w-4 accent-blue-600"
          />
          {copy.selectForPractice}
        </label>
      )}
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h3 id={`game-title-${game.id}`} className="font-semibold text-gray-800 truncate">{game.title}</h3>
          <p id={`game-subject-${game.id}`} className="text-sm text-gray-500 truncate">{game.subject}</p>
        </div>
        <div className="flex flex-col items-end gap-1 shrink-0">
          <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded-full font-medium whitespace-nowrap">
            {gameTypeLabel}
          </span>
          <span className="text-xs bg-blue-50 text-blue-600 px-2 py-1 rounded-full font-medium">
            {learningLanguageLabel} → {languageLabel}
          </span>
          {game.target_age !== null && (
            <span className="text-xs bg-purple-50 text-purple-700 px-2 py-1 rounded-full font-medium">
              {copy.age(game.target_age)}
            </span>
          )}
        </div>
      </div>

      <p id={`game-date-${game.id}`} className="text-xs text-gray-400">
        {new Date(game.created_at).toLocaleDateString(locale === 'he' ? 'he-IL' : 'en-IL', {
          day: 'numeric', month: 'short', year: 'numeric'
        })}
      </p>

      {!showControls && (
        <p id={`game-plays-${game.id}`} className="text-xs font-medium text-gray-500">
          {copy.played(game.play_count ?? 0)}
        </p>
      )}

      {showControls && game.last_completed_at && game.completion_count > 0 && (
        <div className="rounded-xl border border-green-200 bg-green-50 px-3 py-3">
          <p className="text-sm font-semibold text-green-800">{copy.completedRecently}</p>
          <Link
            href={`/dashboard/create?lang=${locale}&from=${game.id}`}
            className="mt-2 inline-flex text-sm font-bold text-green-700 hover:underline"
          >
            {copy.createNext}
          </Link>
        </div>
      )}

      {/* Action buttons */}
      <div id={`game-actions-${game.id}`} className="flex gap-2 pt-1 flex-wrap">
        <Link
          href={`/play/${game.id}?lang=${locale}`}
          className="flex-1 text-center text-sm bg-green-50 hover:bg-green-100 text-green-700 font-medium px-3 py-2 rounded-lg transition-colors"
        >
          {copy.play}
        </Link>
        <CopyLinkButton gameId={game.id} locale={locale} />
        {showControls && (
          <>
            <EditGameButton gameId={game.id} locale={locale} />
            <TogglePublicButton gameId={game.id} isPublic={game.is_public} targetAge={game.target_age} locale={locale} />
            <DeleteGameButton gameId={game.id} locale={locale} />
          </>
        )}
      </div>
    </div>
  )
}

// ── Empty state ──────────────────────────────────────────────────
function EmptyState({ locale }: { locale: AppLocale }) {
  const copy = COPY[locale]
  return (
    <div id="empty-state" className="text-center py-20 bg-white rounded-2xl border border-dashed border-gray-200">
      <p className="text-5xl mb-4">🎮</p>
      <h3 className="text-lg font-semibold text-gray-700">{copy.emptyTitle}</h3>
      <p className="text-gray-400 mt-1 mb-6">{copy.emptyText}</p>
      <Link
        href={`/dashboard/create?lang=${locale}`}
        className="bg-green-600 hover:bg-green-700 text-white font-medium px-6 py-3 rounded-xl transition-colors"
      >
        {copy.createFirst}
      </Link>
    </div>
  )
}
