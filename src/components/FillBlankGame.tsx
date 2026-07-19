'use client';

import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion'
import CelebrationGif from './CelebrationGif';

type FillBlankItem = {
  id: number;
  sentence: string;
  correct_answer: string;
  wrong_answers: string[];
  explanation: string | null;
};

type Props = {
  payload: { items: FillBlankItem[] };
  instructions?: string | null;
  wrongMessage?: string | null;
  finishedMessage?: string | null;
  title?: string | null;
};

function shuffleArray<T>(arr: T[]): T[] {
  return [...arr].sort(() => Math.random() - 0.5);
}

// Splits the sentence into parts around the ___ blank
function SentenceWithBlank({
  sentence,
  selectedAnswer,
}: {
  sentence: string;
  selectedAnswer: string | null;
}) {
  const parts = sentence.split('___');
  return (
    <p
      id="fill-blank-sentence"
      style={{
        fontSize: '1.2rem',
        fontWeight: '600',
        color: '#1e293b',
        textAlign: 'center',
        lineHeight: '2.2',
        margin: '0',
      }}
    >
      {parts[0]}
      <span
        id="fill-blank-box"
        style={{
          display: 'inline-block',
          minWidth: '100px',
          padding: '0.1rem 0.75rem',
          background: selectedAnswer ? '#dcfce7' : '#e0f2fe',
          border: `2px solid ${selectedAnswer ? '#16a34a' : '#0284c7'}`,
          borderRadius: '8px',
          color: selectedAnswer ? '#15803d' : '#0284c7',
          fontWeight: '700',
          textAlign: 'center',
          verticalAlign: 'middle',
          transition: 'all 0.3s ease',
        }}
      >
        {selectedAnswer ?? '?'}
      </span>
      {parts[1]}
    </p>
  );
}

export default function FillBlankGame({ payload, instructions, wrongMessage, finishedMessage }: Props) {
  const items = payload.items;
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
  const [finished, setFinished] = useState(false);
  const [showInstructions, setShowInstructions] = useState(!!instructions);
  const [wrongToast, setWrongToast] = useState(false);

  const current = items[currentIndex];

  // Shuffle options once per question
  const options = useMemo(() => {
    return shuffleArray([current.correct_answer, ...current.wrong_answers]);
  }, [currentIndex]);

  function handleSelect(option: string) {
    if (selected !== null) return; // already answered

    setSelected(option);
    const correct = option === current.correct_answer;
    setIsCorrect(correct);

    if (!correct) {
      setWrongToast(true);
      setTimeout(() => setWrongToast(false), 2000);
    }
  }

  function handleNext() {
    if (currentIndex + 1 >= items.length) {
      setFinished(true);
    } else {
      setCurrentIndex((i) => i + 1);
      setSelected(null);
      setIsCorrect(null);
    }
  }

  // ── Instructions screen ──────────────────────────────────────────────────
  if (showInstructions) {
    return (
      <div
        id="fill-blank-instructions-screen"
        style={{
          minHeight: '100vh',
          background: 'linear-gradient(135deg, #f0fdf4 0%, #e0f2fe 100%)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '1.5rem',
        }}
      >
        <div style={{ maxWidth: '480px', width: '100%', textAlign: 'center' }}>
          <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📝</div>
          <h2 style={{ color: '#15803d', fontWeight: '700', marginBottom: '1rem' }}>How to play</h2>
          <p style={{ color: '#374151', fontSize: '1.1rem', lineHeight: '1.7', marginBottom: '2rem' }}>
            {instructions}
          </p>
          <button
            id="fill-blank-start-btn"
            onClick={() => setShowInstructions(false)}
            style={{
              background: '#16a34a',
              color: '#ffffff',
              border: 'none',
              borderRadius: '12px',
              padding: '0.9rem 2.5rem',
              fontWeight: '700',
              fontSize: '1.1rem',
              cursor: 'pointer',
            }}
          >
            Let's go!
          </button>
        </div>
      </div>
    );
  }

  // ── Finished screen ──────────────────────────────────────────────────────
  if (finished) {
    return (
      <div
        id="fill-blank-finished-screen"
        style={{
          minHeight: '100vh',
          background: 'linear-gradient(135deg, #f0fdf4 0%, #e0f2fe 100%)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '1.5rem',
        }}
      >
        <div style={{ textAlign: 'center', maxWidth: '400px' }}>
          <CelebrationGif />
          <h2 style={{ fontSize: '2rem', fontWeight: '700', color: '#15803d', marginBottom: '0.5rem' }}>
            {finishedMessage || 'Amazing job! 🎉'}
          </h2>
          <p style={{ color: '#6b7280' }}>You completed all {items.length} sentences!</p>
        </div>
      </div>
    );
  }

  // ── Game screen ──────────────────────────────────────────────────────────
  const progress = ((currentIndex) / items.length) * 100;

  return (
    <div
      id="fill-blank-game-screen"
      style={{
        height: '100vh',
        overflow: 'hidden',
        background: 'linear-gradient(135deg, #f0fdf4 0%, #e0f2fe 100%)',
        display: 'flex',
        flexDirection: 'column',
        padding: '1.5rem 1rem 1rem',
        boxSizing: 'border-box',
      }}
    >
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

      {/* Middle section — grows to fill available space */}
      <div
        id="fill-blank-middle"
        style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'flex-start',
          gap: '1rem',
          overflowY: 'auto',
          paddingBottom: '0.5rem',
        }}
      >
        {/* Sentence card */}
        <div id="fill-blank-sentence-card" style={{
          background: '#ffffff',
          borderRadius: '16px',
          boxShadow: '0 4px 24px rgba(0,0,0,0.08)',
          padding: '1.5rem',
          width: '100%',
          maxWidth: '600px',
          alignSelf: 'center',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}>
          <SentenceWithBlank sentence={current.sentence} selectedAnswer={selected} />
        </div>

        {/* Wrong toast */}
        {wrongToast && (
          <div
            id="fill-blank-wrong-toast"
            style={{
              background: '#dc2626',
              color: '#ffffff',
              borderRadius: '12px',
              padding: '0.75rem 1.5rem',
              fontWeight: '600',
              marginBottom: '1rem',
              fontSize: '1rem',
            }}
          >
            {wrongMessage || 'Try again! 💪'}
          </div>
        )}

        {/* Answer options — 2x2 grid */}
        <div
          id="fill-blank-options-grid"
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '0.75rem',
            width: '100%',
            maxWidth: '600px',
            alignSelf: 'center',
          }}
        >
          {options.map((option) => {
            let bg = '#ffffff';
            let border = '2px solid #e5e7eb';
            let color = '#1e293b';

            if (selected !== null) {
              if (option === current.correct_answer) {
                bg = '#dcfce7'; border = '2px solid #16a34a'; color = '#15803d';
              } else if (option === selected) {
                bg = '#fee2e2'; border = '2px solid #dc2626'; color = '#dc2626';
              } else {
                bg = '#f9fafb'; color = '#9ca3af';
              }
            }

            return (
              <button
                key={option}
                id={`fill-blank-option-${option}`}
                onClick={() => handleSelect(option)}
                disabled={selected !== null}
                style={{
                  background: bg,
                  border,
                  borderRadius: '12px',
                  padding: '1rem',
                  fontSize: '1.1rem',
                  fontWeight: '600',
                  color,
                  cursor: selected !== null ? 'default' : 'pointer',
                  transition: 'all 0.2s ease',
                }}
              >
                {option}
              </button>
            );
          })}
        </div>

        {/* Explanation (grammar mode) */}
        {selected && current.explanation && (
          <div
            id="fill-blank-explanation"
            style={{
              background: '#fefce8',
              border: '1px solid #fde047',
              borderRadius: '12px',
              padding: '0.6rem 1rem',
              width: '100%',
              maxWidth: '600px',
              alignSelf: 'center',
              color: '#713f12',
              fontSize: '0.85rem',
            }}
          >
            💡 {current.explanation}
          </div>
        )}

        {/* Next button */}
        {selected && (
          <button
            id="fill-blank-next-btn"
            onClick={handleNext}
            style={{
              background: '#2563eb',
              color: '#ffffff',
              border: 'none',
              borderRadius: '12px',
              padding: '0.9rem 2.5rem',
              fontWeight: '700',
              fontSize: '1.1rem',
              cursor: 'pointer',
              width: '100%',
              maxWidth: '600px',
              alignSelf: 'center',
            }}
          >
            {currentIndex + 1 >= items.length ? 'Finish 🏆' : 'Next →'}
          </button>
        )}
      </div>
    </div>
  );
}