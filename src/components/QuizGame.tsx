'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import CelebrationGif from '@/components/CelebrationGif';


interface QuizItem {
  id: number
  question: string
  correct_answer: string
  wrong_answers: string[]
  explanation?: string | null
}

interface GamePayload {
  game_type: string
  quiz_mode: 'vocabulary' | 'grammar'
  subject: string
  items: QuizItem[]
}

interface Props {
  payload: GamePayload
  instructions?: string
  wrongMessage?: string
  finishedMessage?: string
  title?: string
}

function shuffle<T>(arr: T[]): T[] {
  return [...arr].sort(() => Math.random() - 0.5)
}

function buildOptions(item: QuizItem): string[] {
  return shuffle([item.correct_answer, ...item.wrong_answers])
}

export default function QuizGame({ payload, instructions, wrongMessage, finishedMessage, title }: Props) {
  const [showInstructions, setShowInstructions] = useState(!!instructions)
  const [currentIndex, setCurrentIndex] = useState(0)
  const [options] = useState<string[][]>(() => payload.items.map(buildOptions))
  const [selected, setSelected] = useState<string | null>(null)
  const [result, setResult] = useState<'correct' | 'wrong' | null>(null)
  const [correctCount, setCorrectCount] = useState(0)
  const [finished, setFinished] = useState(false)
  const [showWrongToast, setShowWrongToast] = useState(false)

  const currentItem = payload.items[currentIndex]
  const currentOptions = options[currentIndex]

  function handleSelect(option: string) {
    if (result) return
    setSelected(option)
    if (option === currentItem.correct_answer) {
      setResult('correct')
      setCorrectCount(prev => prev + 1)
    } else {
      setResult('wrong')
      if (wrongMessage) {
        setShowWrongToast(true)
        setTimeout(() => setShowWrongToast(false), 1800)
      }
    }
  }

  function handleNext() {
    const next = currentIndex + 1
    if (next >= payload.items.length) {
      setFinished(true)
      return
    }
    setCurrentIndex(next)
    setSelected(null)
    setResult(null)
  }

  function restartGame() {
    setCurrentIndex(0)
    setSelected(null)
    setResult(null)
    setCorrectCount(0)
    setFinished(false)
    if (instructions) setShowInstructions(true)
  }

  function getOptionStyle(option: string): React.CSSProperties {
    if (!result) return { background: '#ffffff', color: '#1e293b', border: '3px solid #e2e8f0' }
    if (option === currentItem.correct_answer) return { background: '#16a34a', color: '#ffffff', border: '3px solid #15803d' }
    if (option === selected && result === 'wrong') return { background: '#ef4444', color: '#ffffff', border: '3px solid #dc2626' }
    return { background: '#f8fafc', color: '#94a3b8', border: '3px solid #e2e8f0' }
  }

  // ── Instructions ──────────────────────────────────────────────
  if (showInstructions && instructions) {
    return (
      <div
        id="instructions-screen"
        className="min-h-screen flex items-start justify-center pt-12"
        style={{ background: 'linear-gradient(135deg, #e0f2fe 0%, #dcfce7 100%)' }}
      >
        <div className="bg-white rounded-3xl shadow-2xl p-10 text-center space-y-8 w-full max-w-xs mx-4">
          <div style={{ fontSize: '5rem', lineHeight: '1' }}>📖</div>
          <p style={{ fontSize: '1.75rem' }} className="text-gray-600 font-medium leading-relaxed" dir="auto">
            {instructions}
          </p>
          <button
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

  // ── Finished ──────────────────────────────────────────────────
  if (finished) {
    return (
      <div
        id="finished-screen"
        className="min-h-screen flex items-center justify-center"
        style={{ background: 'linear-gradient(135deg, #e0f2fe 0%, #dcfce7 100%)' }}
      >
        <div className="bg-white rounded-3xl shadow-2xl p-10 text-center space-y-6 w-full max-w-xs mx-4">
          <div style={{ fontSize: '5rem', lineHeight: '1.2' }}><CelebrationGif /> </div>
          {finishedMessage && (
            <p className="font-semibold text-gray-600" dir="auto" style={{ fontSize: '1.75rem' }}>
              {finishedMessage}
            </p>
          )}
          <div className="text-5xl font-black" style={{ color: '#16a34a' }}>
            {correctCount}/{payload.items.length}
          </div>
          <button
            onClick={restartGame}
            style={{ background: '#16a34a' }}
            className="w-full text-white font-black text-2xl py-5 rounded-2xl shadow-lg active:scale-95 transition-transform"
          >
            🔄
          </button>
        </div>
      </div>
    )
  }

    // ── Main game ─────────────────────────────────────────────────
  return (
    <div
      id="game-screen"
      className="flex flex-col px-4 py-6 max-w-lg mx-auto"
      style={{
        height: '100vh',
        overflow: 'hidden',
        background: 'linear-gradient(135deg, #e0f2fe 0%, #dcfce7 100%)',
        boxSizing: 'border-box',
      }}
    >

      {/* Wrong toast */}
      <AnimatePresence>
        {showWrongToast && wrongMessage && (
          <motion.div
            id="wrong-toast"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed top-4 left-1/2 z-50 rounded-2xl px-6 py-4 shadow-xl font-bold text-center"
            style={{
              transform: 'translateX(-50%)',
              background: '#ef4444',
              color: '#ffffff',
              fontSize: '1.3rem',
              maxWidth: '80vw',
            }}
            dir="auto"
          >
            {wrongMessage}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Progress bar — fixed at top */}
      <div id="progress-bar-container" className="flex items-center gap-3 mb-3 flex-shrink-0">
        <div
          id="progress-bar-track"
          className="flex-1 rounded-full h-3"
          style={{ background: '#bbf7d0' }}
        >
          <motion.div
            id="progress-bar-fill"
            className="h-3 rounded-full"
            style={{ background: '#16a34a' }}
            animate={{ width: `${(currentIndex / payload.items.length) * 100}%` }}
            transition={{ duration: 0.4 }}
          />
        </div>
        <span id="progress-counter" className="text-sm font-black" style={{ color: '#15803d' }}>
          {currentIndex + 1}/{payload.items.length}
        </span>
      </div>

      {/* Scrollable middle — grows to fill remaining height */}
      <div
        id="game-content"
        className="flex flex-col gap-4 flex-1 overflow-y-auto"
        style={{ minHeight: 0 }}
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={currentIndex}
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -40 }}
            className="flex flex-col gap-4"
          >

            {/* Question card */}
            <div
              id="question-card"
              className="bg-white rounded-3xl shadow-lg p-6 text-center flex-shrink-0"
              style={{ border: '3px solid #e2e8f0' }}
            >
              <p
                id="question-text"
                className="font-black text-gray-800"
                style={{ fontSize: 'clamp(1.3rem, 5vw, 2rem)' }}
                dir="auto"
              >
                {currentItem.question}
              </p>
            </div>

            {/* Options grid */}
            <div id="options-grid" className="grid grid-cols-2 gap-3 flex-shrink-0">
              {currentOptions.map((option, i) => (
                <motion.button
                  key={`${currentIndex}-${i}`}
                  id={`option-${i}`}
                  onClick={() => handleSelect(option)}
                  disabled={!!result}
                  whileTap={result ? {} : { scale: 0.96 }}
                  className="rounded-2xl px-4 py-5 font-bold shadow-md text-center transition-colors"
                  style={{
                    ...getOptionStyle(option),
                    fontSize: 'clamp(0.9rem, 3vw, 1.15rem)',
                    minHeight: '72px',
                  }}
                  dir="auto"
                >
                  {option}
                </motion.button>
              ))}
            </div>

            {/* Explanation */}
            <AnimatePresence>
              {result && currentItem.explanation && (
                <motion.div
                  id="explanation-box"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="rounded-2xl px-5 py-4 text-center font-medium flex-shrink-0"
                  style={{
                    background: '#fefce8',
                    border: '2px solid #fde047',
                    color: '#854d0e',
                    fontSize: '1rem',
                  }}
                  dir="auto"
                >
                  💡 {currentItem.explanation}
                </motion.div>
              )}
            </AnimatePresence>

            {/* Next button */}
            <AnimatePresence>
              {result && (
                <motion.button
                  id="next-button"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  onClick={handleNext}
                  className="w-full rounded-2xl font-black text-white shadow-lg active:scale-95 transition-transform flex items-center justify-center flex-shrink-0"
                  style={{
                    background: result === 'correct' ? '#16a34a' : '#0284c7',
                    height: '64px',
                    fontSize: '2rem',
                    border: 'none',
                  }}
                >
                  {currentIndex + 1 >= payload.items.length ? '🏆' : '→'}
                </motion.button>
              )}
            </AnimatePresence>

          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  )}