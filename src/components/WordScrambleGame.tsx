'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import GameHeader from '@/components/GameHeader'
import ProgressBar from '@/components/ProgressBar'
import InstructionsScreen from '@/components/InstructionsScreen'
import FinishedScreen from '@/components/FinishedScreen'
import { scrambleLetters, shuffleDifferent } from '@/lib/game-randomization'
import type { AppLocale } from '@/lib/site-language'
import type { PracticeNavigation } from '@/lib/practice-sessions'
import { useSpeech } from '@/hooks/useSpeech'


interface GameItem {
  id: number
  correct_answer: string
  scrambled_letters: string[]
  clue: string
}

interface GamePayload {
  game_type: string
  subject: string
  items: GameItem[]
}

interface Props {
  payload: GamePayload
  instructions?: string
  wrongMessage?: string
  finishedMessage?: string
  title?: string
  gameId?: string
  locale?: AppLocale
  parentHandoffPath?: string
  practiceNavigation?: PracticeNavigation
  learningLanguage?: string
}

export default function WordScrambleGame({ payload, instructions, wrongMessage, finishedMessage, title, gameId, locale, parentHandoffPath, practiceNavigation, learningLanguage = 'English' }: Props) {
  const { speak } = useSpeech(learningLanguage)
  const [items, setItems] = useState(() => shuffleDifferent(payload.items).map((item) => ({
    ...item,
    // Re-scramble at play time so each session gets a fresh letter order.
    scrambled_letters: scrambleLetters(item.correct_answer),
  })))
  const [currentIndex, setCurrentIndex] = useState(0)
  const [selectedLetters, setSelectedLetters] = useState<{ letter: string; originalIndex: number }[]>([])
  const [availableLetters, setAvailableLetters] = useState<{ letter: string; originalIndex: number }[]>(
    items[0].scrambled_letters.map((l, i) => ({ letter: l, originalIndex: i }))
  )
  const [result, setResult] = useState<'correct' | 'wrong' | null>(null)
  const [finished, setFinished] = useState(false)
  const [showInstructions, setShowInstructions] = useState(!!instructions)

  const currentItem = items[currentIndex]

  function selectLetter(letterObj: { letter: string; originalIndex: number }) {
    if (result) return
    setSelectedLetters(prev => [...prev, letterObj])
    setAvailableLetters(prev => prev.filter(l => l.originalIndex !== letterObj.originalIndex))
  }

  function removeLetter(letterObj: { letter: string; originalIndex: number }, index: number) {
    if (result) return
    setSelectedLetters(prev => prev.filter((_, i) => i !== index))
    setAvailableLetters(prev => [...prev, letterObj])
  }

  function checkAnswer() {
    const answer = selectedLetters.map(l => l.letter).join('')
    if (answer.toLowerCase() === currentItem.correct_answer.toLowerCase()) {
      setResult('correct')
      speak(currentItem.correct_answer)
    } else {
      setResult('wrong')
    }
  }

  function nextWord() {
    const nextIndex = currentIndex + 1
    if (nextIndex >= items.length) {
      setFinished(true)
      return
    }
    setCurrentIndex(nextIndex)
    setSelectedLetters([])
    setAvailableLetters(items[nextIndex].scrambled_letters.map((l, i) => ({ letter: l, originalIndex: i })))
    setResult(null)
  }

  function resetWord() {
    setSelectedLetters([])
    setAvailableLetters(currentItem.scrambled_letters.map((l, i) => ({ letter: l, originalIndex: i })))
    setResult(null)
  }

  // ── Instructions screen ──────────────────────────────────────
  if (showInstructions && instructions) {
    return <InstructionsScreen instructions={instructions} emoji="📖" locale={locale} onStart={() => setShowInstructions(false)} />
  }

  // ── Finished screen ──────────────────────────────────────────
  if (finished) {
    return (
      <FinishedScreen
        finishedMessage={finishedMessage}
        gameId={gameId}
        locale={locale}
        parentHandoffPath={parentHandoffPath}
        practiceNavigation={practiceNavigation}
        onRestart={() => {
          const nextItems = shuffleDifferent(items).map((item) => ({
            ...item,
            scrambled_letters: scrambleLetters(item.correct_answer),
          }))
          setItems(nextItems)
          setCurrentIndex(0)
          setSelectedLetters([])
          setAvailableLetters(nextItems[0].scrambled_letters.map((l, i) => ({ letter: l, originalIndex: i })))
          setResult(null)
          setFinished(false)
          if (instructions) setShowInstructions(true)
        }}
      />
    )
  }

  // ── Main game ────────────────────────────────────────────────
  return (
    <>
      <GameHeader gameTitle={title} practiceBoardPath={practiceNavigation?.sessionPath} locale={locale} />
      <div
        id="game-screen"
        className="min-h-[calc(100vh-56px)] flex flex-col px-3 py-3 sm:px-4 sm:py-4 max-w-md sm:max-w-lg lg:max-w-xl mx-auto overflow-hidden"
        style={{ background: 'linear-gradient(135deg, #e0f2fe 0%, #dcfce7 100%)' }}
      >

      {/* ── Progress bar ── */}
      <ProgressBar currentIndex={currentIndex} totalItems={items.length} />

      <AnimatePresence mode="wait">
        <motion.div
          key={currentIndex}
          initial={{ opacity: 0, x: 50 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -50 }}
          className="flex flex-col flex-1 gap-2 sm:gap-4"
        >

          {/* ── Game card ── */}
          <div
            id="game-card"
            className="rounded-3xl shadow-xl p-4 sm:p-6"
            style={{
              background:
                result === 'correct' ? '#f0fdf4' :
                result === 'wrong'   ? '#fff1f2' :
                '#ffffff',
              border: `3px solid ${
                result === 'correct' ? '#86efac' :
                result === 'wrong'   ? '#fca5a5' :
                '#e2e8f0'
              }`
            }}
          >

            {/* Clue */}
            <div id="clue-container" className="text-center mb-3 sm:mb-5">
              <p
                id="clue-text"
                className="text-xl sm:text-2xl font-bold"
                style={{ color: '#64748b' }}
                dir="auto"
              >
                {currentItem.clue}
              </p>
            </div>

            {/* Result indicator */}
            <AnimatePresence>
              {result === 'wrong' && (
                <motion.div
                  id="wrong-indicator"
                  initial={{ opacity: 0, scale: 0.5 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  className="text-center mb-4"
                >
                  <div className="text-5xl mb-2">❌</div>
                  {wrongMessage && (
                    <p id="wrong-message" className="font-semibold text-red-500" dir="auto" style={{ fontSize: '1.4rem' }}>
                      {wrongMessage}
                    </p>
                  )}
                </motion.div>
              )}
              {result === 'correct' && (
                <motion.div
                  id="correct-indicator"
                  initial={{ opacity: 0, scale: 0.5 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  className="text-center text-5xl mb-4"
                >
                  ✅
                </motion.div>
              )}
            </AnimatePresence>

            {/* Answer slots */}
            <div
              id="answer-slots"
              className="flex flex-nowrap justify-center gap-1 items-center min-h-[48px] sm:min-h-[56px] overflow-hidden"
            >
              {result === 'wrong' ? (
                currentItem.correct_answer.split('').map((letter, i) => {
                  const len = currentItem.correct_answer.length
                  const size = len > 10 ? '24px' : len > 6 ? '32px' : '44px'
                  const font = len > 10 ? '0.8rem' : len > 6 ? '1.1rem' : '1.5rem'
                  return (
                    <motion.div
                      id={`correct-letter-${i}`}
                      key={i}
                      initial={{ scale: 0, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ delay: i * 0.07, type: 'spring', stiffness: 200 }}
                      className="rounded-xl flex items-center justify-center font-black shadow-md flex-shrink-0"
                      style={{ color: '#1a772a', width: size, height: size, fontSize: font }}
                    >
                      {letter.toUpperCase()}
                    </motion.div>
                  )
                })
              ) : selectedLetters.length === 0 ? (
                <div
                  id="empty-answer-placeholder"
                  className="w-32 h-1 rounded-full"
                  style={{ background: '#e2e8f0' }}
                />
              ) : (
                selectedLetters.map((letterObj, index) => {
                  const len = currentItem.scrambled_letters.length
                  const size = len > 10 ? '24px' : len > 6 ? '32px' : '44px'
                  const font = len > 10 ? '0.8rem' : len > 6 ? '1.1rem' : '1.5rem'
                  return (
                    <motion.button
                      id={`ordered-letter-${index}`}
                      key={`selected-${index}`}
                      initial={{ scale: 0.7, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      onClick={() => removeLetter(letterObj, index)}
                      disabled={!!result}
                      className="rounded-xl font-black shadow-md active:scale-95 transition-transform flex items-center justify-center flex-shrink-0"
                      style={{ color: '#2a5c38', border: 'none', width: size, height: size, fontSize: font }}
                    >
                      {letterObj.letter.toUpperCase()}
                    </motion.button>
                  )
                })
              )}
            </div>
          </div>

          {/* ── Scrambled letters pool ── */}
          {!result && (
            <div id="scrambled-letters-pool" className="flex flex-wrap justify-center gap-2 sm:gap-3 py-1 sm:py-2">
              {availableLetters.map((letterObj) => (
                <motion.button
                  id={`scrambled-letter-${letterObj.originalIndex}`}
                  key={`available-${letterObj.originalIndex}`}
                  whileTap={{ scale: 0.85 }}
                  onClick={() => selectLetter(letterObj)}
                  className="w-12 h-12 sm:w-14 sm:h-14 lg:w-16 lg:h-16 rounded-2xl text-xl sm:text-2xl lg:text-3xl font-black active:scale-90 transition-transform"
                  style={{
                    color: '#633313',
                    background: '#ffffff',
                    border: '2px solid #cbd5e1'
                  }}
                >
                  {letterObj.letter.toUpperCase()}
                </motion.button>
              ))}
            </div>
          )}

          {/* ── Action buttons ── */}
          <div id="action-buttons" className="flex gap-2 sm:gap-3 mt-2">
            {!result ? (
              <>
                <button
                  id="reset-button"
                  onClick={resetWord}
                  className="rounded-2xl text-2xl sm:text-[2rem] lg:text-[2.5rem] font-black shadow-lg active:scale-95 transition-transform flex items-center justify-center"
                  style={{ background: '#0284c7', color: '#ffffff', border: 'none', width: '72px', fontSize: '1.75rem', height: '44px' }}
                >
                  ↺
                </button>
                <button
                  id="check-button"
                  onClick={checkAnswer}
                  disabled={selectedLetters.length !== currentItem.scrambled_letters.length}
                  className="flex-1 rounded-2xl text-2xl sm:text-[2rem] lg:text-[2.5rem] font-black shadow-lg active:scale-95 transition-transform flex items-center justify-center"
                  style={{
                    background: selectedLetters.length !== currentItem.scrambled_letters.length ? '#e2e8f0' : '#16a34a',
                    color: selectedLetters.length !== currentItem.scrambled_letters.length ? '#94a3b8' : '#ffffff',
                    border: 'none',
                    fontSize: '1.75rem',
                    height: '44px'
                  }}
                >
                  ✓
                </button>
              </>
            ) : (
              <button
                id={result === 'wrong' ? 'retry-button' : 'next-button'}
                onClick={result === 'wrong' ? resetWord : nextWord}
                className="flex-1 rounded-2xl text-2xl sm:text-[2rem] lg:text-[2.5rem] font-black shadow-lg active:scale-95 transition-transform flex items-center justify-center"
                style={{
                  background: result === 'correct' ? '#16a34a' : '#0284c7',
                  color: '#ffffff',
                  height: '44px',
                  fontSize: '1.75rem',
                  border: 'none'
                }}
              >
                {result === 'wrong'
                  ? '↺'
                  : currentIndex + 1 >= items.length
                  ? '🏆'
                  : '→'}
              </button>
            )}
          </div>

        </motion.div>
      </AnimatePresence>
    </div>
    </>
  )
}
