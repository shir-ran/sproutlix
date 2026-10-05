'use client'

import { useEffect } from 'react'
import CelebrationGif from '@/components/CelebrationGif'
import ParentHandoff from '@/components/ParentHandoff'
import type { AppLocale } from '@/lib/site-language'

interface FinishedScreenProps {
  finishedMessage?: string
  onRestart: () => void
  gameId?: string
  locale?: AppLocale
  parentHandoffPath?: string
}

export default function FinishedScreen({
  finishedMessage,
  onRestart,
  gameId,
  locale = 'en',
  parentHandoffPath,
}: FinishedScreenProps) {
  useEffect(() => {
    if (!gameId) return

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
  }, [gameId])

  return (
    <div
      id="finished-screen"
      className="min-h-screen flex items-center justify-center"
      style={{ background: 'linear-gradient(135deg, #e0f2fe 0%, #dcfce7 100%)' }}
    >
      <div className="bg-white rounded-3xl shadow-2xl p-10 text-center space-y-6 w-full max-w-xs mx-4">
        <div style={{ fontSize: '5rem', lineHeight: '1.2' }}>
          <CelebrationGif />
        </div>
        {finishedMessage && (
          <p className="font-semibold text-gray-600" dir="auto" style={{ fontSize: '1.75rem' }}>
            {finishedMessage}
          </p>
        )}
        <button
          onClick={onRestart}
          style={{ background: '#16a34a' }}
          className="w-full text-white font-black text-2xl py-5 rounded-2xl shadow-lg active:scale-95 transition-transform"
        >
          🔄
        </button>
        {parentHandoffPath && <ParentHandoff path={parentHandoffPath} locale={locale} />}
      </div>
    </div>
  )
}
