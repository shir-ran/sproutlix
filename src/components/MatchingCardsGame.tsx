'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import CelebrationGif from '@/components/CelebrationGif';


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

const PAIRS_PER_ROUND = 4

function shuffle<T>(arr: T[]): T[] {
  return [...arr].sort(() => Math.random() - 0.5)
}

function buildRound(items: MatchItem[]): { english: CardState[]; translation: CardState[] } {
  const english: CardState[] = shuffle(items.map(item => ({
    id: `en-${item.id}`,
    pairId: item.id,
    text: item.english,
    type: 'english' as const,
    matched: false,
    selected: false,
  })))
  const translation: CardState[] = shuffle(items.map(item => ({
    id: `tr-${item.id}`,
    pairId: item.id,
    text: item.translation,
    type: 'translation' as const,
    matched: false,
    selected: false,
  })))
  return { english, translation }
}

export default function MatchingCardsGame({ payload, instructions, finishedMessage, wrongMessage }: Props) {
  const [showInstructions, setShowInstructions] = useState(!!instructions)
  const [finished, setFinished] = useState(false)

  // Split all items into rounds of PAIRS_PER_ROUND
  const [rounds] = useState<MatchItem[][]>(() => {
    const shuffled = shuffle(payload.items)
    const result: MatchItem[][] = []
    for (let i = 0; i < shuffled.length; i += PAIRS_PER_ROUND) {
      result.push(shuffled.slice(i, i + PAIRS_PER_ROUND))
    }
    return result
  })

  const [roundIndex, setRoundIndex] = useState(0)
  const [englishCards, setEnglishCards] = useState<CardState[]>([])
  const [translationCards, setTranslationCards] = useState<CardState[]>([])
  const [selectedCard, setSelectedCard] = useState<CardState | null>(null)
  const [wrongPair, setWrongPair] = useState<[string, string] | null>(null)
  const [roundMatchedCount, setRoundMatchedCount] = useState(0)
  const [totalMatchedCount, setTotalMatchedCount] = useState(0)
  const [showWrongToast, setShowWrongToast] = useState(false)
  const [showRoundComplete, setShowRoundComplete] = useState(false)

  function loadRound(index: number) {
    const { english, translation } = buildRound(rounds[index])
    setEnglishCards(english)
    setTranslationCards(translation)
    setSelectedCard(null)
    setWrongPair(null)
    setRoundMatchedCount(0)
    setShowRoundComplete(false)
  }

  useEffect(() => { loadRound(0) }, [])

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
      // Correct match
      updateCard(selectedCard.id, { matched: true, selected: false })
      updateCard(card.id, { matched: true, selected: false })
      setSelectedCard(null)
      const newRoundCount = roundMatchedCount + 1
      const newTotalCount = totalMatchedCount + 1
      setRoundMatchedCount(newRoundCount)
      setTotalMatchedCount(newTotalCount)

      if (newRoundCount === rounds[roundIndex].length) {
        // Round complete
        setTimeout(() => {
          if (roundIndex + 1 >= rounds.length) {
            setFinished(true)
          } else {
            setShowRoundComplete(true)
          }
        }, 600)
      }
    } else {
      // Wrong match
      setWrongPair([selectedCard.id, card.id])
      updateCard(selectedCard.id, { selected: false })
      updateCard(card.id, { selected: false })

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

  function goToNextRound() {
    const next = roundIndex + 1
    setRoundIndex(next)
    loadRound(next)
  }

  function restartGame() {
    setRoundIndex(0)
    setTotalMatchedCount(0)
    setFinished(false)
    loadRound(0)
  }

  function getCardStyle(card: CardState): React.CSSProperties {
    if (card.matched) return { background: '#16a34a', color: '#ffffff', border: '3px solid #15803d' }
    if (wrongPair && (wrongPair[0] === card.id || wrongPair[1] === card.id))
      return { background: '#ef4444', color: '#ffffff', border: '3px solid #dc2626' }
    if (card.selected) return { background: '#2563eb', color: '#ffffff', border: '3px solid #1d4ed8' }
    return { background: '#ffffff', color: '#1e293b', border: '3px solid #e2e8f0' }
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
          <p id="instructions-text" style={{ fontSize: '1.9rem' }} className="text-gray-600 font-medium leading-relaxed" dir="auto">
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
        className="min-h-screen flex items-start justify-center pt-8 pb-8"
        style={{ background: 'linear-gradient(135deg, #e0f2fe 0%, #dcfce7 100%)' }}
      >
        <div id="finished-card" className="bg-white rounded-3xl shadow-2xl p-6 sm:p-10 text-center space-y-4 w-full max-w-xs mx-4">
          <div id="finished-emoji" style={{ fontSize: '4.5rem', lineHeight: '1.1' }}> <CelebrationGif /> </div>
          {finishedMessage && (
            <p id="finished-message" className="font-semibold text-gray-600" dir="auto" style={{ fontSize: '1.6rem' }}>
              {finishedMessage}
            </p>
          )}
          <div id="finished-score" className="text-4xl sm:text-5xl font-black" style={{ color: '#16a34a' }}>
            {payload.items.length}/{payload.items.length}
          </div>
          <button
            id="finished-replay-button"
            onClick={restartGame}
            style={{ background: '#16a34a' }}
            className="w-full text-white font-black text-2xl py-4 rounded-2xl shadow-lg active:scale-95 transition-transform"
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
      className="fixed inset-0 flex flex-col px-4 py-4"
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
                fontSize: '1.4rem',
                maxWidth: '80vw',
              }}
            dir="auto"
          >
            {wrongMessage}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Round complete overlay */}
      <AnimatePresence>
        {showRoundComplete && (
          <motion.div
            id="round-complete-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-40 flex items-center justify-center"
            style={{ background: 'rgba(0,0,0,0.4)' }}
          >
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              className="bg-white rounded-3xl shadow-2xl p-8 text-center space-y-5 mx-6"
              style={{ maxWidth: '320px', width: '100%' }}
            >
              <div style={{ fontSize: '4rem' }}>⭐</div>
              <div className="text-3xl font-black" style={{ color: '#16a34a' }}>
                Round {roundIndex + 1} done!
              </div>
              <div className="text-gray-500 font-medium">
                {rounds.length - roundIndex - 1} round{rounds.length - roundIndex - 1 !== 1 ? 's' : ''} to go
              </div>
              <button
                id="next-round-button"
                onClick={goToNextRound}
                style={{ background: '#16a34a' }}
                className="w-full text-white font-black text-2xl py-4 rounded-2xl shadow-lg active:scale-95 transition-transform"
              >
                Next Round →
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header — overall progress + round indicator */}
      <div id="game-header" className="flex items-center justify-between mb-3">
        <div id="round-indicator" className="flex gap-1.5">
          {rounds.map((_, i) => (
            <div
              key={i}
              className="h-2.5 rounded-full transition-all duration-300"
              style={{
                width: i === roundIndex ? '24px' : '10px',
                background: i < roundIndex ? '#16a34a' : i === roundIndex ? '#2563eb' : '#cbd5e1'
              }}
            />
          ))}
        </div>
        <span
          id="progress-counter"
          className="text-base font-black"
          style={{ color: '#15803d' }}
        >
          {totalMatchedCount}/{payload.items.length}
        </span>
      </div>

      {/* Column headers */}
      <div id="column-headers" className="flex gap-3 mb-2">
        <p className="flex-1 text-center text-sm font-bold text-gray-400 uppercase tracking-wider">
          English
        </p>
        <p className="flex-1 text-center text-sm font-bold text-gray-400 uppercase tracking-wider">
          🌍
        </p>
      </div>

      {/* Cards */}
      <div id="cards-container" className="flex gap-3 flex-1 min-h-0">

        {/* English column */}
        <div id="english-column" className="flex-1 flex flex-col gap-2 min-h-0">
          {englishCards.map(card => (
            <motion.button
              key={card.id}
              id={`card-${card.id}`}
              onClick={() => handleCardClick(card)}
              disabled={card.matched}
              whileTap={card.matched ? {} : { scale: 0.96 }}
              className="flex-1 w-full rounded-2xl font-bold shadow-md flex items-center justify-center text-center px-3 transition-colors"
              style={{
                ...getCardStyle(card),
                fontSize: 'clamp(1rem, 3.8vw, 1.25rem)',
                minHeight: 0,
              }}
            >
              {card.text}
            </motion.button>
          ))}
        </div>

        {/* Translation column */}
        <div id="translation-column" className="flex-1 flex flex-col gap-2 min-h-0">
          {translationCards.map(card => (
            <motion.button
              key={card.id}
              id={`card-${card.id}`}
              onClick={() => handleCardClick(card)}
              disabled={card.matched}
              whileTap={card.matched ? {} : { scale: 0.96 }}
              className="flex-1 w-full rounded-2xl font-bold shadow-md flex items-center justify-center text-center px-3 transition-colors"
              style={{
                ...getCardStyle(card),
                fontSize: 'clamp(1rem, 3.8vw, 1.25rem)',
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
          onClick={restartGame}
          className="rounded-2xl font-black shadow-lg active:scale-95 transition-transform flex items-center gap-2 px-8"
          style={{ background: '#0284c7', color: '#ffffff', border: 'none', height: '48px', fontSize: '1.125rem' }}
        >
          ↺ Reset
        </button>
      </div>

    </div>
  )
}