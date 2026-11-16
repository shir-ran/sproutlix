'use client'

import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import GameHeader from '@/components/GameHeader'
import ProgressBar from '@/components/ProgressBar'
import WrongToast from '@/components/WrongToast'
import InstructionsScreen from '@/components/InstructionsScreen'
import FinishedScreen from '@/components/FinishedScreen'
import { shuffle } from '@/lib/game-randomization'
import type { AppLocale } from '@/lib/site-language'
import type { PracticeNavigation } from '@/lib/practice-sessions'
import { useSpeech } from '@/hooks/useSpeech'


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
  gameId?: string
  locale?: AppLocale
  parentHandoffPath?: string
  practiceNavigation?: PracticeNavigation
  learningLanguage?: string
}

function buildOptions(item: QuizItem): string[] {
  return shuffle([item.correct_answer, ...item.wrong_answers])
}

export default function QuizGame({ payload, instructions, wrongMessage, finishedMessage, title, gameId, locale, parentHandoffPath, practiceNavigation, learningLanguage = 'English' }: Props) {
  const { speak } = useSpeech(learningLanguage)
  const [items] = useState(() => shuffle(payload.items))
  const [showInstructions, setShowInstructions] = useState(!!instructions)
  const [currentIndex, setCurrentIndex] = useState(0)
  const [options] = useState<string[][]>(() => items.map(buildOptions))
  const [wrongSelections, setWrongSelections] = useState<string[]>([])
  const [result, setResult] = useState<'correct' | null>(null)
  const [finished, setFinished] = useState(false)
  const [showWrongToast, setShowWrongToast] = useState(false)

  const currentItem = items[currentIndex]
  const currentOptions = options[currentIndex]

  useEffect(() => {
    if (payload.quiz_mode === 'vocabulary' && !showInstructions && !finished) {
      speak(currentItem.question)
    }
  }, [currentIndex, currentItem.question, finished, payload.quiz_mode, showInstructions, speak])

  function handleSelect(option: string) {
    if (result) return
    if (payload.quiz_mode === 'grammar') speak(option)
    if (option === currentItem.correct_answer) {
      setResult('correct')
    } else {
      setWrongSelections(prev => prev.includes(option) ? prev : [...prev, option])
      if (wrongMessage) {
        setShowWrongToast(true)
        setTimeout(() => setShowWrongToast(false), 1800)
      }
    }
  }

  function handleNext() {
    const next = currentIndex + 1
    if (next >= items.length) {
      setFinished(true)
      return
    }
    setCurrentIndex(next)
    setWrongSelections([])
    setResult(null)
  }

  function restartGame() {
    setCurrentIndex(0)
    setWrongSelections([])
    setResult(null)
    setFinished(false)
    if (instructions) setShowInstructions(true)
  }

  function getOptionStyle(option: string): React.CSSProperties {
    if (wrongSelections.includes(option)) {
      return { background: '#ef4444', color: '#ffffff', border: '3px solid #dc2626' }
    }
    if (!result) return { background: '#ffffff', color: '#1e293b', border: '3px solid #e2e8f0' }
    if (option === currentItem.correct_answer) return { background: '#16a34a', color: '#ffffff', border: '3px solid #15803d' }
    return { background: '#f8fafc', color: '#94a3b8', border: '3px solid #e2e8f0' }
  }

  // ── Instructions ──────────────────────────────────────────────
  if (showInstructions && instructions) {
    return <InstructionsScreen instructions={instructions} emoji="❓" locale={locale} onStart={() => setShowInstructions(false)} />
  }

  // ── Finished ──────────────────────────────────────────────────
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

    // ── Main game ─────────────────────────────────────────────────
  return (
    <>
      <GameHeader gameTitle={title} practiceBoardPath={practiceNavigation?.sessionPath} locale={locale} />
      <div
        id="game-screen"
        className="flex flex-col px-4 py-4 sm:py-6 max-w-lg mx-auto"
        style={{
          height: 'calc(100vh - 56px)',
          overflow: 'hidden',
          background: 'linear-gradient(135deg, #e0f2fe 0%, #dcfce7 100%)',
          boxSizing: 'border-box',
        }}
      >

      {/* Wrong toast */}
      <WrongToast show={showWrongToast} message={wrongMessage || ''} />

      {/* Progress bar — fixed at top */}
      <ProgressBar currentIndex={currentIndex} totalItems={items.length} />

      <div
        id="game-content"
        className="flex flex-col gap-4 flex-1 overflow-y-auto mb-3"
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
                  disabled={!!result || wrongSelections.includes(option)}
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
                    background: '#16a34a',
                    height: '64px',
                    fontSize: '2rem',
                    border: 'none',
                  }}
                >
                  {currentIndex + 1 >= items.length ? '🏆' : '→'}
                </motion.button>
              )}
            </AnimatePresence>

          </motion.div>
        </AnimatePresence>
      </div>
    </div>
    </>
  )}
