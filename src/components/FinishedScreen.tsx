'use client'

import { useEffect, useRef } from 'react'
import Link from 'next/link'
import CelebrationGif from '@/components/CelebrationGif'
import ParentHandoff from '@/components/ParentHandoff'
import type { AppLocale } from '@/lib/site-language'
import type { PracticeNavigation } from '@/lib/practice-sessions'
import { markPracticeGameComplete } from '@/lib/practice-progress'
import SpeechToggleButton from '@/components/SpeechToggleButton'
import { playCompletionTune } from '@/lib/completion-tune'
import { GrowthFinish, useGrowthPlay } from '@/components/GrowthPlay'

interface FinishedScreenProps {
  finishedMessage?: string
  onRestart: () => void
  gameId?: string
  locale?: AppLocale
  parentHandoffPath?: string
  practiceNavigation?: PracticeNavigation
}

export default function FinishedScreen({
  finishedMessage,
  onRestart,
  gameId,
  locale = 'en',
  parentHandoffPath,
  practiceNavigation,
}: FinishedScreenProps) {
  const growth = useGrowthPlay()
  const tunePlayed = useRef(false)
  const practiceCopy = locale === 'he'
    ? { list: 'חזרה ללוח המשימות', done: 'המשימה הושלמה!', replay: 'לשחק במשחק הזה שוב' }
    : { list: 'Back to mission board', done: 'Mission complete!', replay: 'Play this game again' }

  useEffect(() => {
    // React development mode may run effects more than once. Keep the chime
    // to one play for each time the finish screen is reached.
    if (tunePlayed.current) return
    tunePlayed.current = true
    playCompletionTune()
  }, [])

  useEffect(() => {
    if (!gameId || growth) return

    if (practiceNavigation) {
      markPracticeGameComplete(practiceNavigation.sessionId, gameId)
    }

    const storageKey = `sproutlix:completion:${gameId}`
    let sessionId = sessionStorage.getItem(storageKey)
    if (!sessionId) {
      sessionId = crypto.randomUUID()
      sessionStorage.setItem(storageKey, sessionId)
    }

    void fetch(`/api/games/${gameId}/complete`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ sessionId }),
      keepalive: true,
    }).catch(() => {
      // Completion tracking must never interrupt the child's finish screen.
    })
  }, [gameId, growth, practiceNavigation])

  if (growth) return <GrowthFinish growth={growth} onRestart={onRestart} />

  return (
    <div
      id="finished-screen"
      className="min-h-screen flex items-center justify-center"
      style={{ background: 'linear-gradient(135deg, #e0f2fe 0%, #dcfce7 100%)' }}
    >
      <div className="fixed right-3 top-3 z-20">
        <SpeechToggleButton locale={locale} />
      </div>
      <div className="bg-white rounded-3xl shadow-2xl p-10 text-center space-y-6 w-full max-w-xs mx-4">
        <div style={{ fontSize: '5rem', lineHeight: '1.2' }}>
          <CelebrationGif />
        </div>
        {finishedMessage && (
          <p className="font-semibold text-gray-600" dir="auto" style={{ fontSize: '1.75rem' }}>
            {finishedMessage}
          </p>
        )}
        {practiceNavigation && (
          <div className="space-y-3">
            <p className="text-lg font-black text-green-800">{practiceCopy.done}</p>
            <Link
              href={practiceNavigation.sessionPath}
              className="block w-full touch-manipulation rounded-2xl bg-blue-600 px-4 py-4 text-xl font-black text-white shadow-lg transition hover:bg-blue-700 active:scale-[0.97]"
            >
              {practiceCopy.list}
            </Link>
          </div>
        )}
        <button
          onClick={onRestart}
          aria-label={practiceNavigation ? practiceCopy.replay : undefined}
          style={{ background: practiceNavigation ? '#f0fdf4' : '#16a34a' }}
          className={`w-full touch-manipulation rounded-2xl py-4 font-black shadow-sm transition-transform active:scale-95 ${practiceNavigation ? 'border-2 border-green-200 text-base text-green-800' : 'text-2xl text-white'}`}
        >
          {practiceNavigation ? `🔄 ${practiceCopy.replay}` : '🔄'}
        </button>
        {!practiceNavigation && parentHandoffPath && <ParentHandoff path={parentHandoffPath} locale={locale} />}
      </div>
    </div>
  )
}
