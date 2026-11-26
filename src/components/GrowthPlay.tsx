'use client'

import Link from 'next/link'
import { createContext, useCallback, useContext, useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from 'react'
import GrowthPlant from '@/components/GrowthPlant'
import { growthCopy } from '@/lib/growth-copy'
import { completeGrowthGame, growthSnapshot, matchesGrowthGame, readGrowthSession, subscribeToGrowth, type GrowthGame, type GrowthLocale } from '@/lib/growth-session'
import { getDirection } from '@/lib/site-language'

type GrowthPlay = { game: GrowthGame; locale: GrowthLocale; boardPath: string; recordFinish: () => void; resetTimer: () => void }
const GrowthContext = createContext<GrowthPlay | null>(null)

export function useGrowthPlay() {
  return useContext(GrowthContext)
}

export function GrowthPlayProvider({ game, locale, children }: { game: GrowthGame; locale: GrowthLocale; children: ReactNode }) {
  const startedAt = useRef<number | null>(null)
  const resetTimer = useCallback(() => {
    startedAt.current = performance.now()
  }, [])
  useEffect(() => { resetTimer() }, [game.id, resetTimer])

  const recordFinish = useCallback(() => {
    const now = performance.now()
    completeGrowthGame(game, now - (startedAt.current ?? now))
  }, [game])

  return (
    <GrowthContext.Provider value={{ game, locale, boardPath: `/free-play?lang=${locale}`, recordFinish, resetTimer }}>
      <div lang={locale} dir={getDirection(locale)}>{children}</div>
    </GrowthContext.Provider>
  )
}

export function GrowthFinish({ growth, onRestart }: { growth: GrowthPlay; onRestart: () => void }) {
  const { game, locale, boardPath, recordFinish, resetTimer } = growth
  const copy = growthCopy[locale]
  const raw = useSyncExternalStore(subscribeToGrowth, growthSnapshot, () => '')
  const completed = readGrowthSession(raw)?.completed ?? []
  const [earnedGrowth] = useState(() => {
    const session = readGrowthSession(growthSnapshot())
    return Boolean(session && matchesGrowthGame(game, session) && !session.completed.includes(game.id))
  })

  useEffect(() => { recordFinish() }, [recordFinish])

  return (
    <div id="finished-screen" className="grid min-h-screen place-items-center bg-gradient-to-br from-sky-50 to-emerald-50 px-4 py-10 text-gray-800">
      <section className="w-full max-w-md space-y-4 rounded-3xl border border-green-200 bg-white p-6 text-center shadow-lg shadow-green-900/5 sm:p-8">
        <h1 className="text-3xl font-black text-green-900">{copy.reward}</h1>
        <GrowthPlant completed={completed.length} animate={earnedGrowth && completed.includes(game.id)} />
        <p role="status" className="font-bold text-green-800">
          {earnedGrowth && completed.includes(game.id) ? copy.grown : copy.count(completed.length)}
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link href={boardPath} className="rounded-xl bg-green-700 px-5 py-3 font-bold text-white hover:bg-green-800">{copy.back}</Link>
          <button type="button" onClick={() => { resetTimer(); onRestart() }} className="rounded-xl border border-green-300 px-4 py-3 font-semibold text-green-800 hover:bg-green-50">{copy.replay}</button>
        </div>
      </section>
    </div>
  )
}
