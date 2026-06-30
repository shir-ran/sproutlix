'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

interface MatchItem {
  id: number
  english: string
  translation: string
}

interface GamePayload {
  game_type: string
  subject: string
  items: MatchItem[]
}

interface Props {
  payload: GamePayload
  instructions?: string
  finishedMessage?: string
  wrongMessage?: string
}

interface CardState {
  id: string
  pairId: number
  text: string
  type: 'english' | 'translation'
  matched: boolean
  selected: boolean
}

function shuffle<T>(arr: T[]): T[] {
  return [...arr].sort(() => Math.random() - 0.5)
}

export default function MatchingCardsGame({ payload, instructions, finishedMessage, wrongMessage }: Props) {
  const [showInstructions, setShowInstructions] = useState(!!instructions)
  const [finished, setFinished] = useState(false)
  const [englishCards, setEnglishCards] = useState<CardState[]>([])
  const [translationCards, setTranslationCards] = useState<CardState[]>([])
  const [selectedCard, setSelectedCard] = useState<CardState | null>(null)
  const [wrongPair, setWrongPair] = useState<[string, string] | null>(null)
  const [matchedCount, setMatchedCount] = useState(0)
  const [showWrongToast, setShowWrongToast] = useState(false)

  function initCards() {
    const eng: CardState[] = shuffle(payload.items.map(item => ({
      id: `en-${item.id}`,
      pairId: item.id,
      text: item.english,
      type: 'english' as const,
      matched: false,
      selected: false,
    })))
    const tr: CardState[] = shuffle(payload.items.map(item => ({
      id: `tr-${item.id}`,
      pairId: item.id,
      text: item.translation,
      type: 'translation' as const,
      matched: false,
      selected: false,
    })))
    setEnglishCards(eng)
    setTranslationCards(tr)
    setSelectedCard(null)
    setWrongPair(null)
    setMatchedCount(0)
    setFinished(false)
    setShowWrongToast(false)
  }

  useEffect(() => { initCards() }, [])

  function handleCardClick(card: CardState) {
    if (card.matched || wrongPair) return

    if (selectedCard?.id === card.id) {
      setSelectedCard(null)
      updateCard(card.id, { selected: false })
      return
    }

    if (!selectedCard) {
      setSelectedCard(card)
      updateCard(card.id, { selected: true })
      return
    }

    if (selectedCard.type === card.type) {
      updateCard(selectedCard.id, { selected: false })
      setSelectedCard(card)
      updateCard(card.id, { selected: true })
      return
    }

    if (selectedCard.pairId === card.pairId) {
      updateCard(selectedCard.id, { matched: true, selected: false })
      updateCard(card.id, { matched: true, selected: false })
      setSelectedCard(null)
      const newCount = matchedCount + 1
      setMatchedCount(newCount)
      if (newCount === payload.items.length) {
        setTimeout(() => setFinished(true), 600)
      }
    } else {
      setWrongPair([selectedCard.id, card.id])
      updateCard(selectedCard.id, { selected: false })
      updateCard(card.id, { selected: false })

      // Show toast only if wrongMessage is set
      if (wrongMessage) {
        setShowWrongToast(true)
        setTimeout(() => setShowWrongToast(false), 1800)
      }

      setTimeout(() => {
        setWrongPair(null)
        setSelectedCard(null)
      }, 800)
    }
  }

  function updateCard(id: string, updates: Partial<CardState>) {
    setEnglishCards(prev => prev.map(c => c.id === id ? { ...c, ...updates } : c))
    setTranslationCards(prev => prev.map(c => c.id === id ? { ...c, ...updates } : c))
  }

  function getCardStyle(card: CardState): React.CSSProperties {
    if (card.matched) return { background: '#16a34a', color: '#ffffff', border: '2px solid #15803d' }
    if (wrongPair && (wrongPair[0] === card.id || wrongPair[1] === card.id))
      return { background: '#ef4444', color: '#ffffff', border: '2px solid #dc2626' }
    if (card.selected) return { background: '#2563eb', color: '#ffffff', border: '2px solid #1d4ed8' }
    return { background: '#ffffff', color: '#1e293b', border: '2px solid #e2e8f0' }
  }

  // ── Instructions screen ──────────────────────────────────────
  if (showInstructions && instructions) {
    return (
      <div
        id="instructions-screen"
        className="min-h-screen flex items-start justify-center pt-12"
        style={{ background: 'linear-gradient(135deg, #e0f2fe 0%, #dcfce7 100%)' }}
      >
        <div id="instructions-card" className="bg-white rounded-3xl shadow-2xl p-10 text-center space-y-8 w-full max-w-xs mx-4">
          <div id="instructions-icon" style={{ fontSize: '5rem', lineHeight: '1' }}>📖</div>
          <p id="instructions-text" style={{ fontSize: '1.75rem' }} className="text-gray-600 font-medium leading-relaxed" dir="auto">
            {instructions}
          </p>
          <button
            id="instructions-start-button"
            onClick={() => setShowInstructions(false)}
            style={{ background: '#16a34a' }}
            className="w-full text-white font-black text-2xl py-5 rounded-2xl shadow-lg active:scale-95 transition-transform"
          >
            ▶
          </button>
        </div>
      </div>
    )
  }

  // ── Finished screen ──────────────────────────────────────────
  if (finished) {
    return (
      <div
        id="finished-screen"
        className="min-h-screen flex items-center justify-center"
        style={{ background: 'linear-gradient(135deg, #e0f2fe 0%, #dcfce7 100%)' }}
      >
        <div id="finished-card" className="bg-white rounded-3xl shadow-2xl p-10 text-center space-y-6 w-full max-w-xs mx-4">
          <div id="finished-emoji" style={{ fontSize: '5rem', lineHeight: '1.2' }}>🎉</div>
          {finishedMessage && (
            <p id="finished-message" className="font-semibold text-gray-600" dir="auto" style={{ fontSize: '1.75rem' }}>
              {finishedMessage}
            </p>
          )}
          <div id="finished-score" className="text-5xl font-black" style={{ color: '#16a34a' }}>
            {payload.items.length}/{payload.items.length}
          </div>
          <button
            id="finished-replay-button"
            onClick={initCards}
            style={{ background: '#16a34a' }}
            className="w-full text-white font-black text-2xl py-5 rounded-2xl shadow-lg active:scale-95 transition-transform"
          >
            🔄
          </button>
        </div>
      </div>
    )
  }

  // ── Main game ────────────────────────────────────────────────
  return (
    <div
      id="game-screen"
      className="fixed inset-0 flex flex-col px-3 py-4"
      style={{ background: 'linear-gradient(135deg, #e0f2fe 0%, #dcfce7 100%)' }}
    >
      {/* Wrong message toast */}
      <AnimatePresence>
        {showWrongToast && wrongMessage && (
          <motion.div
            id="wrong-toast"
            initial={{ opacity: 0, y: -20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            className="absolute top-4 left-1/2 z-50 rounded-2xl px-6 py-4 shadow-xl text-center font-bold"
            style={{
              transform: 'translateX(-50%)',
              background: '#ef4444',
              color: '#ffffff',
              fontSize: '1.3rem',
              maxWidth: '80vw',
              whiteSpace: 'nowrap',
            }}
            dir="auto"
          >
            {wrongMessage}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Progress bar */}
      <div id="progress-bar-container" className="flex items-center gap-3 mb-3">
        <div
          id="progress-bar-track"
          className="flex-1 rounded-full h-3"
          style={{ background: '#bbf7d0' }}
        >
          <motion.div
            id="progress-bar-fill"
            className="h-3 rounded-full"
            style={{ background: '#16a34a' }}
            animate={{ width: `${(matchedCount / payload.items.length) * 100}%` }}
            transition={{ duration: 0.4 }}
          />
        </div>
        <span
          id="progress-counter"
          className="text-sm font-black w-14 text-right"
          style={{ color: '#15803d' }}
        >
          {matchedCount}/{payload.items.length}
        </span>
      </div>

      {/* Column headers */}
      <div id="column-headers" className="flex gap-3 mb-2">
        <p className="flex-1 text-center text-xs font-bold text-gray-400 uppercase tracking-wider">English</p>
        <p className="flex-1 text-center text-xs font-bold text-gray-400 uppercase tracking-wider">🌍</p>
      </div>

      {/* Cards — flex-1 fills remaining height, cards split it equally */}
      <div id="cards-container" className="flex gap-3 flex-1 min-h-0">

        {/* English column */}
        <div id="english-column" className="flex-1 flex flex-col gap-1.5 min-h-0">
          {englishCards.map(card => (
            <motion.button
              key={card.id}
              id={`card-${card.id}`}
              onClick={() => handleCardClick(card)}
              disabled={card.matched}
              whileTap={card.matched ? {} : { scale: 0.96 }}
              className="flex-1 w-full rounded-xl font-bold shadow-sm transition-colors flex items-center justify-center text-center px-2"
              style={{
                ...getCardStyle(card),
                fontSize: 'clamp(0.65rem, 2vw, 0.9rem)',
                minHeight: 0,
              }}
            >
              {card.text}
            </motion.button>
          ))}
        </div>

        {/* Translation column */}
        <div id="translation-column" className="flex-1 flex flex-col gap-1.5 min-h-0">
          {translationCards.map(card => (
            <motion.button
              key={card.id}
              id={`card-${card.id}`}
              onClick={() => handleCardClick(card)}
              disabled={card.matched}
              whileTap={card.matched ? {} : { scale: 0.96 }}
              className="flex-1 w-full rounded-xl font-bold shadow-sm transition-colors flex items-center justify-center text-center px-2"
              style={{
                ...getCardStyle(card),
                fontSize: 'clamp(0.65rem, 2vw, 0.9rem)',
                minHeight: 0,
              }}
              dir="auto"
            >
              {card.text}
            </motion.button>
          ))}
        </div>
      </div>

      {/* Reset button */}
      <div id="reset-container" className="flex justify-center mt-3">
        <button
          id="reset-button"
          onClick={initCards}
          className="rounded-2xl font-black shadow-lg active:scale-95 transition-transform flex items-center justify-center gap-2 px-8"
          style={{ background: '#0284c7', color: '#ffffff', border: 'none', height: '48px', fontSize: '1rem' }}
        >
          ↺ Reset
        </button>
      </div>
    </div>
  )
}