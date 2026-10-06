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
    eyebrow: 'Your practice session',
    progress: (completed: number, total: number) => `${completed} of ${total} tasks completed`,
    complete: 'Completed',
    play: 'Play',
    continue: 'Continue',
    allDone: 'Amazing work! You finished every task.',
    types: {
      word_scramble: 'Word scramble',
      matching_cards: 'Matching cards',
      quiz: 'Quiz',
      fill_blank: 'Complete the missing word',
    },
  },
  he: {
    eyebrow: 'התרגול שלך',
    progress: (completed: number, total: number) => `${completed} מתוך ${total} משימות הושלמו`,
    complete: 'הושלם',
    play: 'משחק',
    continue: 'המשך',
    allDone: 'כל הכבוד! השלמת את כל משימות התרגול.',
    types: {
      word_scramble: 'ערבוב אותיות',
      matching_cards: 'קלפים תואמים',
      quiz: 'חידון',
      fill_blank: 'השלמת המילה החסרה',
    },
  },
} as const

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

  return (
    <main lang={locale} dir={locale === 'he' ? 'rtl' : 'ltr'} className="min-h-screen bg-gradient-to-b from-green-50 via-white to-blue-50 px-4 py-8 text-gray-800">
      <div className="mx-auto w-full max-w-xl">
        <header className="rounded-3xl bg-white p-6 text-center shadow-lg shadow-green-900/5">
          <p className="text-sm font-black uppercase tracking-wider text-green-700">{copy.eyebrow}</p>
          <h1 className="mt-2 text-3xl font-black text-gray-900" dir="auto">{session.title}</h1>
          <p className="mt-3 font-semibold text-gray-500">{copy.progress(completedCount, session.games.length)}</p>
          <div className="mt-4 h-3 overflow-hidden rounded-full bg-gray-100" aria-hidden="true">
            <div className="h-full rounded-full bg-green-500 transition-all" style={{ width: `${(completedCount / session.games.length) * 100}%` }} />
          </div>
        </header>

        {allDone && (
          <section className="mt-5 rounded-3xl border-2 border-green-200 bg-green-100 p-6 text-center">
            <p className="text-5xl" aria-hidden="true">🏆</p>
            <h2 className="mt-3 text-xl font-black text-green-900">{copy.allDone}</h2>
          </section>
        )}

        <ol className="mt-5 space-y-3">
          {session.games.map((game, index) => {
            const isComplete = completed.has(game.id)
            const gameType = copy.types[game.game_type as keyof typeof copy.types] ?? game.game_type.replaceAll('_', ' ')

            return (
              <li key={game.id} className={`rounded-2xl border bg-white p-4 shadow-sm ${isComplete ? 'border-green-200' : 'border-gray-100'}`}>
                <div className="flex items-center gap-4">
                  <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-lg font-black ${isComplete ? 'bg-green-600 text-white' : 'bg-green-100 text-green-800'}`}>
                    {isComplete ? '✓' : index + 1}
                  </span>
                  <div className="min-w-0 flex-1">
                    <h2 className="truncate font-black text-gray-900" dir="auto">{game.title}</h2>
                    <p className="mt-0.5 text-sm text-gray-500">{gameType}</p>
                  </div>
                  <Link
                    href={`/play/${game.id}?session=${session.id}&lang=${locale}`}
                    className={`shrink-0 rounded-xl px-4 py-2 text-sm font-black ${isComplete ? 'bg-gray-100 text-gray-600 hover:bg-gray-200' : 'bg-green-600 text-white hover:bg-green-700'}`}
                  >
                    {isComplete ? copy.continue : copy.play}
                  </Link>
                </div>
              </li>
            )
          })}
        </ol>
      </div>
    </main>
  )
}
