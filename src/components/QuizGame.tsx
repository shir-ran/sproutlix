'use client'

import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import GameHeader from '@/components/GameHeader'
import ProgressBar from '@/components/ProgressBar'
import InstructionsScreen from '@/components/InstructionsScreen'
import FinishedScreen from '@/components/FinishedScreen'
import { useGrowthPlay } from '@/components/GrowthPlay'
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

const quizCopy = {
  en: { check: 'Check answer', correct: 'Correct!', incorrect: 'Not quite.', answer: 'Correct answer', next: 'Next question', finish: 'Finish quiz' },
  he: { check: 'בדיקת תשובה', correct: 'נכון!', incorrect: 'לא בדיוק.', answer: 'התשובה הנכונה', next: 'לשאלה הבאה', finish: 'סיום החידון' },
  ru: { check: 'Проверить ответ', correct: 'Верно!', incorrect: 'Не совсем.', answer: 'Правильный ответ', next: 'Следующий вопрос', finish: 'Завершить викторину' },
  ar: { check: 'تحقّق من الإجابة', correct: 'إجابة صحيحة!', incorrect: 'ليست الإجابة الصحيحة.', answer: 'الإجابة الصحيحة', next: 'السؤال التالي', finish: 'إنهاء الاختبار' },
}

export default function QuizGame({ payload, instructions, wrongMessage, finishedMessage, title, gameId, locale, parentHandoffPath, practiceNavigation, learningLanguage = 'English' }: Props) {
  const displayLocale = useGrowthPlay()?.locale ?? locale ?? 'en'
  const copy = quizCopy[displayLocale]
  const { speak } = useSpeech(learningLanguage)
  const [items] = useState(() => shuffle(payload.items))
  const [showInstructions, setShowInstructions] = useState(!!instructions)
  const [currentIndex, setCurrentIndex] = useState(0)
  const [options] = useState<string[][]>(() => items.map(buildOptions))
  const [selected, setSelected] = useState<string | null>(null)
  const [committed, setCommitted] = useState(false)
  const [finished, setFinished] = useState(false)
  const feedbackRef = useRef<HTMLDivElement>(null)

  const currentItem = items[currentIndex]
  const currentOptions = options[currentIndex]
  const correct = selected === currentItem.correct_answer
  const lastQuestion = currentIndex + 1 === items.length

  useEffect(() => {
    if (payload.quiz_mode === 'vocabulary' && !showInstructions && !finished) {
      speak(currentItem.question)
    }
  }, [currentIndex, currentItem.question, finished, payload.quiz_mode, showInstructions, speak])

  useEffect(() => {
    if (committed && !finished) feedbackRef.current?.focus()
  }, [committed, finished])

  function handleSelect(option: string) {
    if (committed) return
    setSelected(option)
    if (payload.quiz_mode === 'grammar') speak(option)
  }

  function handleNext() {
    if (!committed) return
    if (lastQuestion) {
      setFinished(true)
      return
    }
    setCurrentIndex(currentIndex + 1)
    setSelected(null)
    setCommitted(false)
  }

  function restartGame() {
    setCurrentIndex(0)
    setSelected(null)
    setCommitted(false)
    setFinished(false)
    if (instructions) setShowInstructions(true)
  }

  function getOptionStyle(option: string): React.CSSProperties {
    if (!committed) {
      return option === selected
        ? { background: '#e0f2fe', color: '#075985', border: '3px solid #0284c7' }
        : { background: '#ffffff', color: '#1e293b', border: '3px solid #e2e8f0' }
    }
    if (option === selected && !correct) {
      return { background: '#ef4444', color: '#ffffff', border: '3px solid #dc2626' }
    }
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
                  type="button"
                  aria-pressed={option === selected}
                  onClick={() => handleSelect(option)}
                  disabled={committed}
                  whileTap={committed ? undefined : { scale: 0.96 }}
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

            {committed ? (
              <>
                <div ref={feedbackRef} tabIndex={-1} className={`rounded-2xl border px-5 py-4 text-center ${
                  correct ? 'border-green-200 bg-green-50 text-green-900' : 'border-amber-200 bg-amber-50 text-amber-950'
                }`}>
                  <p className="font-black">{correct ? copy.correct : copy.incorrect}</p>
                  {!correct && (
                    <>
                      {wrongMessage && <p className="mt-1" dir="auto">{wrongMessage}</p>}
                      <p className="mt-1">{copy.answer}: <bdi className="font-bold">{currentItem.correct_answer}</bdi></p>
                    </>
                  )}
                  {currentItem.explanation && <p id="explanation-box" className="mt-3" dir="auto">💡 {currentItem.explanation}</p>}
                </div>
                <button type="button" id="next-button" onClick={handleNext}
                  className="w-full shrink-0 rounded-2xl bg-green-700 px-4 py-4 text-lg font-black text-white shadow-lg transition hover:bg-green-800 active:scale-95">
                  {lastQuestion ? copy.finish : copy.next}
                </button>
              </>
            ) : (
              <button type="button" id="check-answer-button" aria-label={copy.check} title={copy.check}
                disabled={selected === null} onClick={() => { if (selected !== null) setCommitted(true) }}
                className="w-full shrink-0 rounded-2xl bg-sky-700 px-4 py-3 text-3xl font-black text-white shadow-lg transition enabled:hover:bg-sky-800 enabled:active:scale-95 disabled:bg-gray-200 disabled:text-gray-500">
                <span aria-hidden="true">{displayLocale === 'he' || displayLocale === 'ar' ? '←' : '→'}</span>
              </button>
            )}

          </motion.div>
        </AnimatePresence>
      </div>
    </div>
    </>
  )}
