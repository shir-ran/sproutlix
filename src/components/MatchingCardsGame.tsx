'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import GameHeader from '@/components/GameHeader'
import WrongToast from '@/components/WrongToast'
import InstructionsScreen from '@/components/InstructionsScreen'
import FinishedScreen from '@/components/FinishedScreen'
import { shuffle } from '@/lib/game-randomization'
import type { AppLocale } from '@/lib/site-language'
import type { PracticeNavigation } from '@/lib/practice-sessions'
import { useSpeech } from '@/hooks/useSpeech'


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
  learningLanguage?: string
  instructions?: string
  finishedMessage?: string
  wrongMessage?: string
  title?: string
  gameId?: string
  locale?: AppLocale
  parentHandoffPath?: string
  practiceNavigation?: PracticeNavigation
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

function splitIntoRounds(items: MatchItem[]): MatchItem[][] {
  const remainder = items.length % PAIRS_PER_ROUND
  const fullRoundCount = Math.floor(items.length / PAIRS_PER_ROUND)
  let roundSizes: number[]

  if (remainder === 1 && fullRoundCount >= 1) {
    roundSizes = [
      ...Array.from({ length: fullRoundCount - 1 }, () => PAIRS_PER_ROUND),
      PAIRS_PER_ROUND + 1,
    ]
  } else if (remainder === 2 && fullRoundCount >= 2) {
    roundSizes = [
      ...Array.from({ length: fullRoundCount - 2 }, () => PAIRS_PER_ROUND),
      PAIRS_PER_ROUND + 1,
      PAIRS_PER_ROUND + 1,
    ]
  } else if (remainder === 2 && fullRoundCount === 1) {
    // Six pairs cannot form two five-pair rounds, so balance them as 3 + 3.
    roundSizes = [3, 3]
  } else {
    roundSizes = [
      ...Array.from({ length: fullRoundCount }, () => PAIRS_PER_ROUND),
      ...(remainder > 0 ? [remainder] : []),
    ]
  }

  let offset = 0
  return roundSizes.map(size => {
    const round = items.slice(offset, offset + size)
    offset += size
    return round
  })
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

export default function MatchingCardsGame({ payload, learningLanguage = 'English', instructions, finishedMessage, wrongMessage, title, gameId, locale, parentHandoffPath, practiceNavigation }: Props) {
  const { speak } = useSpeech(learningLanguage)
  const [showInstructions, setShowInstructions] = useState(!!instructions)
  const [finished, setFinished] = useState(false)

  // Avoid leaving only one or two pairs in the final round by redistributing
  // those pairs across the preceding round(s).
  const [rounds] = useState<MatchItem[][]>(() => {
    const shuffled = shuffle(payload.items)
    return splitIntoRounds(shuffled)
  })

  const [roundIndex, setRoundIndex] = useState(0)
  const [englishCards, setEnglishCards] = useState<CardState[]>(() => buildRound(rounds[0]).english)
  const [translationCards, setTranslationCards] = useState<CardState[]>(() => buildRound(rounds[0]).translation)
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

  function handleCardClick(card: CardState) {
    if (card.matched || wrongPair) return
    /// Speak the English card text when clicked where English === the kearned language for legacy reasons
    if (card.type === 'english') speak(card.text)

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
    return <InstructionsScreen instructions={instructions} emoji="🎭" locale={locale} onStart={() => setShowInstructions(false)} />
  }

  // ── Finished screen ──────────────────────────────────────────
  if (finished) {
    return (
      <FinishedScreen
        finishedMessage={finishedMessage}
        onRestart={restartGame}
        gameId={gameId}
        locale={locale}
        parentHandoffPath={parentHandoffPath}
        practiceNavigation={practiceNavigation}
      />
    )
  }

  // ── Main game ────────────────────────────────────────────────
  return (
    <>
      <GameHeader gameTitle={title} practiceBoardPath={practiceNavigation?.sessionPath} locale={locale} />
      <div
        id="game-screen"
        className="fixed top-0 left-0 right-0 bottom-0 pt-14 flex flex-col px-4 py-4"
        style={{ background: 'linear-gradient(135deg, #e0f2fe 0%, #dcfce7 100%)' }}
      >

      {/* Wrong message toast */}
      <WrongToast show={showWrongToast} message={wrongMessage || ''} />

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
          {learningLanguage}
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
    </>
  )
}
