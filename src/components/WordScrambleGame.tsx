'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import CelebrationGif from '@/components/CelebrationGif';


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
}

export default function WordScrambleGame({ payload, instructions, wrongMessage, finishedMessage }: Props) {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [selectedLetters, setSelectedLetters] = useState<{ letter: string; originalIndex: number }[]>([])
  const [availableLetters, setAvailableLetters] = useState<{ letter: string; originalIndex: number }[]>(
    payload.items[0].scrambled_letters.map((l, i) => ({ letter: l, originalIndex: i }))
  )
  const [result, setResult] = useState<'correct' | 'wrong' | null>(null)
  const [completedCount, setCompletedCount] = useState(0)
  const [finished, setFinished] = useState(false)
  const [showInstructions, setShowInstructions] = useState(!!instructions)

  const currentItem = payload.items[currentIndex]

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
      setCompletedCount(prev => prev + 1)
    } else {
      setResult('wrong')
    }
  }

  function nextWord() {
    const nextIndex = currentIndex + 1
    if (nextIndex >= payload.items.length) {
      setFinished(true)
      return
    }
    setCurrentIndex(nextIndex)
    setSelectedLetters([])
    setAvailableLetters(payload.items[nextIndex].scrambled_letters.map((l, i) => ({ letter: l, originalIndex: i })))
    setResult(null)
  }

  function resetWord() {
    setSelectedLetters([])
    setAvailableLetters(currentItem.scrambled_letters.map((l, i) => ({ letter: l, originalIndex: i })))
    setResult(null)
  }

  // ── Instructions screen ──────────────────────────────────────
  if (showInstructions && instructions) {
    return (
      <div
        id="instructions-screen"
        className="min-h-[100dvh] flex items-start justify-center px-3 py-3"
        style={{ background: 'linear-gradient(135deg, #e0f2fe 0%, #dcfce7 100%)' }}
      >
        <div id="instructions-card" className="bg-white rounded-3xl shadow-2xl p-6 sm:p-10 text-center space-y-6 sm:space-y-8 w-full max-w-xs mx-4">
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
        className="min-h-[100dvh] flex items-center justify-center px-3 py-3"
        style={{ background: 'linear-gradient(135deg, #e0f2fe 0%, #dcfce7 100%)' }}
      >
        <div id="finished-card" className="bg-white rounded-3xl shadow-2xl p-6 sm:p-10 text-center space-y-6 w-full max-w-xs mx-4">
          <div id="finished-emoji" style={{ fontSize: '5rem', lineHeight: '2' }}><CelebrationGif /></div>
          {finishedMessage && (
            <p id="finished-message" className="font-semibold text-gray-600" dir="auto" style={{ fontSize: '1.75rem' }}>
              {finishedMessage}
            </p>
          )}
          <div id="finished-score" className="text-6xl font-black" style={{ color: '#16a34a' }}>
            {completedCount}/{payload.items.length}
          </div>
          <button
            id="finished-replay-button"
            onClick={() => {
              setCurrentIndex(0)
              setSelectedLetters([])
              setAvailableLetters(payload.items[0].scrambled_letters.map((l, i) => ({ letter: l, originalIndex: i })))
              setResult(null)
              setCompletedCount(0)
              setFinished(false)
              if (instructions) setShowInstructions(true)
            }}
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
      className="min-h-[100dvh] flex flex-col px-3 py-3 sm:px-4 sm:py-6 max-w-md sm:max-w-lg lg:max-w-xl mx-auto overflow-hidden"
      style={{ background: 'linear-gradient(135deg, #e0f2fe 0%, #dcfce7 100%)' }}
    >

      {/* ── Progress bar ── */}
      <div id="progress-bar-container" className="flex items-center gap-2 sm:gap-3 mb-3 sm:mb-6">
        <div
          id="progress-bar-track"
          className="flex-1 rounded-full h-4"
          style={{ background: '#bbf7d0' }}
        >
          <motion.div
            id="progress-bar-fill"
            className="h-4 rounded-full"
            style={{ background: '#16a34a' }}
            animate={{ width: `${(currentIndex / payload.items.length) * 100}%` }}
            transition={{ duration: 0.4 }}
          />
        </div>
        <span
          id="progress-counter"
          className="text-base font-black w-10 text-right"
          style={{ color: '#15803d' }}
        >
          {currentIndex + 1}/{payload.items.length}
        </span>
      </div>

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
              className="flex flex-nowrap justify-center gap-2 min-h-[48px] sm:min-h-[56px] lg:min-h-[72px] items-center overflow-hidden"
            >
              {result === 'wrong' ? (
                currentItem.correct_answer.split('').map((letter, i) => (
                  <motion.div
                    id={`correct-letter-${i}`}
                    key={i}
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ delay: i * 0.07, type: 'spring', stiffness: 200 }}
                    className="h-12 sm:h-14 lg:h-16 rounded-2xl flex-shrink flex items-center justify-center px-3 text-xl sm:text-2xl lg:text-3xl font-black shadow-md"
                    style={{ color: '#1a772a' }}
                  >
                    {letter.toUpperCase()}
                  </motion.div>
                ))
              ) : selectedLetters.length === 0 ? (
                <div
                  id="empty-answer-placeholder"
                  className="w-32 h-1 rounded-full"
                  style={{ background: '#e2e8f0' }}
                />
              ) : (
                selectedLetters.map((letterObj, index) => (
                  <motion.button
                    id={`ordered-letter-${index}`}
                    key={`selected-${index}`}
                    initial={{ scale: 0.7, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    onClick={() => removeLetter(letterObj, index)}
                    disabled={!!result}
                    className="h-12 sm:h-14 lg:h-16 rounded-2xl flex-shrink text-xl sm:text-2xl lg:text-3xl font-black shadow-md active:scale-95 transition-transform"
                    style={{
                      color: '#2a5c38',
                      border: 'none',
                      fontSize: '2rem'
                    }}
                  >
                    {letterObj.letter.toUpperCase()}
                  </motion.button>
                ))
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
                  : currentIndex + 1 >= payload.items.length
                  ? '🏆'
                  : '→'}
              </button>
            )}
          </div>

        </motion.div>
      </AnimatePresence>
    </div>
  )
}