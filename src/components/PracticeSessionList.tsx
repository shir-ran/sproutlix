'use client'

import Link from 'next/link'
import { useCallback, useSyncExternalStore } from 'react'
import type { AppLocale } from '@/lib/site-language'
import type { PracticeSessionManifest } from '@/lib/practice-sessions'
import { readPracticeProgressSnapshot, subscribeToPracticeProgress } from '@/lib/practice-progress'

interface Props {
  session: PracticeSessionManifest
  locale: AppLocale
}

const COPY = {
  en: {
    eyebrow: 'Your mission board',
    progress: (completed: number, total: number) => `${completed} of ${total} missions complete`,
    choose: 'Choose your next mission',
    complete: 'Mission complete!',
    play: 'Start mission',
    playAgain: 'Play again',
    allDone: 'Amazing work! You completed the whole practice session!',
    types: {
      word_scramble: 'Build the words',
      matching_cards: 'Find the matching pairs',
      quiz: 'Beat the quiz',
      fill_blank: 'Find the missing words',
    },
  },
  he: {
    eyebrow: 'לוח המשימות שלך',
    progress: (completed: number, total: number) => `${completed} מתוך ${total} משימות הושלמו`,
    choose: 'איזו משימה בא לך לעשות עכשיו?',
    complete: 'המשימה הושלמה!',
    play: 'מתחילים במשימה',
    playAgain: 'משחק נוסף',
    allDone: 'כל הכבוד! השלמת את כל משימות התרגול!',
    types: {
      word_scramble: 'מרכיבים את המילים',
      matching_cards: 'מוצאים את הזוגות',
      quiz: 'מנצחים בחידון',
      fill_blank: 'מוצאים את המילים החסרות',
    },
  },
} as const

const GAME_STYLES = {
  word_scramble: { emoji: '🔤', color: 'from-violet-500 to-fuchsia-500', shadow: 'shadow-violet-200/70' },
  matching_cards: { emoji: '🃏', color: 'from-sky-500 to-cyan-400', shadow: 'shadow-sky-200/70' },
  quiz: { emoji: '🚀', color: 'from-orange-500 to-amber-400', shadow: 'shadow-orange-200/70' },
  fill_blank: { emoji: '🧩', color: 'from-pink-500 to-rose-400', shadow: 'shadow-pink-200/70' },
} as const

const DEFAULT_GAME_STYLE = { emoji: '🎮', color: 'from-indigo-500 to-blue-500', shadow: 'shadow-indigo-200/70' }

export default function PracticeSessionList({ session, locale }: Props) {
  const copy = COPY[locale]
  const subscribe = useCallback((onChange: () => void) => subscribeToPracticeProgress(session.id, onChange), [session.id])
  const getSnapshot = useCallback(() => readPracticeProgressSnapshot(session.id), [session.id])
  const progressJson = useSyncExternalStore(subscribe, getSnapshot, () => '[]')

  let completedIds: string[] = []
  try {
    const parsed: unknown = JSON.parse(progressJson)
    completedIds = Array.isArray(parsed) ? parsed.filter((value): value is string => typeof value === 'string') : []
  } catch {
    completedIds = []
  }

  const completed = new Set(completedIds)
  const completedCount = session.games.filter((game) => completed.has(game.id)).length
  const allDone = completedCount === session.games.length
  const progressPercentage = Math.round((completedCount / session.games.length) * 100)

  return (
    <main lang={locale} dir={locale === 'he' ? 'rtl' : 'ltr'} className="relative min-h-screen overflow-hidden bg-gradient-to-br from-cyan-100 via-purple-50 to-amber-100 px-4 py-6 text-gray-800 sm:py-10">
      <div className="pointer-events-none absolute -start-20 top-10 h-52 w-52 rounded-full bg-fuchsia-300/30 blur-3xl" aria-hidden="true" />
      <div className="pointer-events-none absolute -end-16 bottom-10 h-64 w-64 rounded-full bg-cyan-300/40 blur-3xl" aria-hidden="true" />

      <div className="relative mx-auto w-full max-w-3xl">
        <header className="overflow-hidden rounded-[2rem] bg-gradient-to-br from-indigo-600 via-violet-600 to-fuchsia-500 p-6 text-white shadow-2xl shadow-violet-300/40 sm:p-8">
          <div className="flex items-center gap-5">
            <div
              className="grid h-24 w-24 shrink-0 place-items-center rounded-full p-2 shadow-lg"
              style={{ background: `conic-gradient(#facc15 ${progressPercentage}%, rgba(255,255,255,0.25) 0)` }}
              aria-hidden="true"
            >
              <div className="grid h-full w-full place-items-center rounded-full bg-indigo-700 text-center">
                <span className="block text-2xl font-black leading-none">{completedCount}/{session.games.length}</span>
                <span className="mt-1 text-2xl">⭐</span>
              </div>
            </div>
            <div className="min-w-0">
              <p className="text-sm font-black uppercase tracking-wider text-yellow-200">{copy.eyebrow}</p>
              <h1 className="mt-1 text-3xl font-black leading-tight sm:text-4xl" dir="auto">{session.title}</h1>
              <p className="mt-2 font-bold text-white/85" aria-live="polite">{copy.progress(completedCount, session.games.length)}</p>
            </div>
          </div>
        </header>

        {allDone ? (
          <section className="mt-5 rounded-[2rem] border-4 border-yellow-300 bg-gradient-to-br from-yellow-100 to-orange-100 p-7 text-center shadow-xl shadow-amber-200/50">
            <p className="text-6xl" aria-hidden="true">🏆🎉</p>
            <h2 className="mt-3 text-2xl font-black text-amber-950">{copy.allDone}</h2>
          </section>
        ) : (
          <h2 className="mt-7 text-center text-xl font-black text-indigo-950 sm:text-2xl">{copy.choose}</h2>
        )}

        <ol className="mt-5 grid gap-4 sm:grid-cols-2">
          {session.games.map((game, index) => {
            const isComplete = completed.has(game.id)
            const gameType = copy.types[game.game_type as keyof typeof copy.types] ?? game.game_type.replaceAll('_', ' ')
            const style = GAME_STYLES[game.game_type as keyof typeof GAME_STYLES] ?? DEFAULT_GAME_STYLE

            return (
              <li key={game.id}>
                <Link
                  href={`/play/${game.id}?session=${session.id}&lang=${locale}`}
                  aria-label={`${isComplete ? copy.playAgain : copy.play}: ${game.title}`}
                  className={`group relative flex min-h-44 touch-manipulation flex-col overflow-hidden rounded-[1.75rem] border-4 p-5 shadow-xl transition duration-150 hover:-translate-y-1 hover:shadow-2xl active:scale-[0.97] ${isComplete ? 'border-emerald-300 bg-emerald-50 shadow-emerald-200/60' : `border-white bg-gradient-to-br ${style.color} text-white ${style.shadow}`}`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <span className={`grid h-14 w-14 place-items-center rounded-2xl text-3xl shadow-sm ${isComplete ? 'bg-white' : 'bg-white/20'}`} aria-hidden="true">{style.emoji}</span>
                    <span className={`grid h-10 min-w-10 place-items-center rounded-full px-3 text-lg font-black ${isComplete ? 'bg-emerald-600 text-white' : 'bg-white/20 text-white'}`}>
                      {isComplete ? '✓' : index + 1}
                    </span>
                  </div>
                  <h3 className={`mt-4 text-xl font-black leading-tight ${isComplete ? 'text-emerald-950' : 'text-white'}`} dir="auto">{game.title}</h3>
                  <p className={`mt-1 text-sm font-bold ${isComplete ? 'text-emerald-700' : 'text-white/85'}`}>{gameType}</p>
                  <div className={`mt-auto pt-4 text-sm font-black ${isComplete ? 'text-emerald-700' : 'text-white'}`}>
                    {isComplete ? `${copy.complete} · ${copy.playAgain}` : `${copy.play} ${locale === 'he' ? '←' : '→'}`}
                  </div>
                </Link>
              </li>
            )
          })}
        </ol>
      </div>
    </main>
  )
}
