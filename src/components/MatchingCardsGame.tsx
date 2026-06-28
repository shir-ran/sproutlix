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
}

interface CardState {
  id: string          // e.g. "en-1" or "tr-1"
  pairId: number
  text: string
  type: 'english' | 'translation'
  matched: boolean
  selected: boolean
}

function shuffle<T>(arr: T[]): T[] {
  return [...arr].sort(() => Math.random() - 0.5)
}

export default function MatchingCardsGame({ payload, instructions, finishedMessage }: Props) {
  const [showInstructions, setShowInstructions] = useState(!!instructions)
  const [finished, setFinished] = useState(false)
  const [englishCards, setEnglishCards] = useState<CardState[]>([])
  const [translationCards, setTranslationCards] = useState<CardState[]>([])
  const [selectedCard, setSelectedCard] = useState<CardState | null>(null)
  const [wrongPair, setWrongPair] = useState<[string, string] | null>(null)
  const [matchedCount, setMatchedCount] = useState(0)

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
  }

  useEffect(() => { initCards() }, [])

  function handleCardClick(card: CardState) {
    if (card.matched || wrongPair) return

    // Clicking same card deselects it
    if (selectedCard?.id === card.id) {
      setSelectedCard(null)
      updateCard(card.id, { selected: false })
      return
    }

    // First selection
    if (!selectedCard) {
      setSelectedCard(card)
      updateCard(card.id, { selected: true })
      return
    }

    // Second selection — must be from the other column
    if (selectedCard.type === card.type) {
      // Same column — switch selection
      updateCard(selectedCard.id, { selected: false })
      setSelectedCard(card)
      updateCard(card.id, { selected: true })
      return
    }

    // Check match
    if (selectedCard.pairId === card.pairId) {
      // Correct match
      updateCard(selectedCard.id, { matched: true, selected: false })
      updateCard(card.id, { matched: true, selected: false })
      setSelectedCard(null)
      const newCount = matchedCount + 1
      setMatchedCount(newCount)
      if (newCount === payload.items.length) {
        setTimeout(() => setFinished(true), 600)
      }
    } else {
      // Wrong match — flash red then reset
      setWrongPair([selectedCard.id, card.id])
      updateCard(selectedCard.id, { selected: false })
      updateCard(card.id, { selected: false })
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
      className="min-h-screen flex flex-col px-3 py-6"
      style={{ background: 'linear-gradient(135deg, #e0f2fe 0%, #dcfce7 100%)' }}
    >
      {/* Progress */}
      <div id="progress-bar-container" className="flex items-center gap-3 mb-6 max-w-2xl mx-auto w-full">
        <div
          id="progress-bar-track"
          className="flex-1 rounded-full h-4"
          style={{ background: '#bbf7d0' }}
        >
          <motion.div
            id="progress-bar-fill"
            className="h-4 rounded-full"
            style={{ background: '#16a34a' }}
            animate={{ width: `${(matchedCount / payload.items.length) * 100}%` }}
            transition={{ duration: 0.4 }}
          />
        </div>
        <span
          id="progress-counter"
          className="text-base font-black w-14 text-right"
          style={{ color: '#15803d' }}
        >
          {matchedCount}/{payload.items.length}
        </span>
      </div>

      {/* Two columns */}
      <div id="cards-container" className="flex gap-3 max-w-2xl mx-auto w-full flex-1">

        {/* English column */}
        <div id="english-column" className="flex-1 flex flex-col gap-2">
          <p className="text-center text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">English</p>
          {englishCards.map(card => (
            <motion.button
              key={card.id}
              id={`card-${card.id}`}
              onClick={() => handleCardClick(card)}
              disabled={card.matched}
              whileTap={card.matched ? {} : { scale: 0.95 }}
              animate={{ scale: wrongPair && (wrongPair[0] === card.id || wrongPair[1] === card.id) ? [1, 1.05, 1] : 1 }}
              className="w-full rounded-2xl px-3 py-3 text-sm font-bold shadow-md transition-all text-center"
              style={getCardStyle(card)}
            >
              {card.text}
            </motion.button>
          ))}
        </div>

        {/* Translation column */}
        <div id="translation-column" className="flex-1 flex flex-col gap-2">
          <p className="text-center text-xs font-bold text-gray-400 uppercase tracking-wider mb-1" dir="auto">
            {payload.items[0]?.translation ? '🌍' : 'Translation'}
          </p>
          {translationCards.map(card => (
            <motion.button
              key={card.id}
              id={`card-${card.id}`}
              onClick={() => handleCardClick(card)}
              disabled={card.matched}
              whileTap={card.matched ? {} : { scale: 0.95 }}
              animate={{ scale: wrongPair && (wrongPair[0] === card.id || wrongPair[1] === card.id) ? [1, 1.05, 1] : 1 }}
              className="w-full rounded-2xl px-3 py-3 text-sm font-bold shadow-md transition-all text-center"
              style={getCardStyle(card)}
              dir="auto"
            >
              {card.text}
            </motion.button>
          ))}
        </div>
      </div>

      {/* Reset button */}
      <div className="flex justify-center mt-6">
        <button
          id="reset-button"
          onClick={initCards}
          className="rounded-2xl font-black shadow-lg active:scale-95 transition-transform flex items-center justify-center gap-2 px-8"
          style={{ background: '#0284c7', color: '#ffffff', border: 'none', height: '52px', fontSize: '1.1rem' }}
        >
          ↺ Reset
        </button>
      </div>
    </div>
  )
}