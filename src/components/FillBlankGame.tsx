'use client';

import { useState, useMemo } from 'react';
import GameHeader from '@/components/GameHeader'
import ProgressBar from '@/components/ProgressBar'
import WrongToast from '@/components/WrongToast'
import InstructionsScreen from '@/components/InstructionsScreen'
import FinishedScreen from '@/components/FinishedScreen'
import type { AppLocale } from '@/lib/site-language'
import type { PracticeNavigation } from '@/lib/practice-sessions'
import { shuffle } from '@/lib/game-randomization';
import { useSpeech } from '@/hooks/useSpeech';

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
  gameId?: string;
  locale?: AppLocale;
  parentHandoffPath?: string;
  practiceNavigation?: PracticeNavigation;
  learningLanguage?: string;
};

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

export default function FillBlankGame({ payload, instructions, wrongMessage, finishedMessage, title, gameId, locale, parentHandoffPath, practiceNavigation, learningLanguage = 'English' }: Props) {
  const { speak } = useSpeech(learningLanguage);
  const [items] = useState(() => shuffle(payload.items));
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [wrongSelections, setWrongSelections] = useState<string[]>([]);
  const [finished, setFinished] = useState(false);
  const [showInstructions, setShowInstructions] = useState(!!instructions);
  const [wrongToast, setWrongToast] = useState(false);

  const current = items[currentIndex];
  const isExplanationRTL = current.explanation ? /[\u0591-\u08FF\u0600-\u06FF]/.test(current.explanation) : false;

  // Shuffle options once per question
  const options = useMemo(() => {
    return shuffle([current.correct_answer, ...current.wrong_answers]);
  }, [current]);

  function handleSelect(option: string) {
    if (selected !== null || wrongSelections.includes(option)) return;
    speak(option);

    const correct = option === current.correct_answer;

    if (correct) {
      setSelected(option);
    } else {
      setWrongSelections(prev => [...prev, option]);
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
      setWrongSelections([]);
    }
  }

  // ── Instructions screen ──────────────────────────────────────────────────
  if (showInstructions) {
    return <InstructionsScreen instructions={instructions || ''} emoji="📕" locale={locale} onStart={() => setShowInstructions(false)} />
  }

  // ── Finished screen ──────────────────────────────────────────────────────
  if (finished) {
    return (
      <FinishedScreen
        finishedMessage={finishedMessage || undefined}
        gameId={gameId}
        locale={locale}
        parentHandoffPath={parentHandoffPath}
        practiceNavigation={practiceNavigation}
        onRestart={() => {
          setCurrentIndex(0)
          setSelected(null)
          setWrongSelections([])
          setFinished(false)
          if (instructions) setShowInstructions(true)
        }}
      />
    );
  }

  // ── Game screen ──────────────────────────────────────────────────────────
  return (
    <>
      <GameHeader gameTitle={title || undefined} practiceBoardPath={practiceNavigation?.sessionPath} locale={locale} />
      <div
        id="fill-blank-game-screen"
        style={{
          height: 'calc(100vh - 56px)',
          overflow: 'hidden',
          background: 'linear-gradient(135deg, #f0fdf4 0%, #e0f2fe 100%)',
          display: 'flex',
          flexDirection: 'column',
          padding: '1rem',
          boxSizing: 'border-box',
        }}
      >
      {/* Progress bar — fixed at top */}
      <ProgressBar currentIndex={currentIndex} totalItems={items.length} />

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
        <WrongToast show={wrongToast} message={wrongMessage || 'Try again! 💪'} />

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

            if (wrongSelections.includes(option)) {
              bg = '#fee2e2'; border = '2px solid #dc2626'; color = '#dc2626';
            } else if (selected !== null) {
              if (option === current.correct_answer) {
                bg = '#dcfce7'; border = '2px solid #16a34a'; color = '#15803d';
              } else {
                bg = '#f9fafb'; color = '#9ca3af';
              }
            }

            return (
              <button
                key={option}
                id={`fill-blank-option-${option}`}
                onClick={() => handleSelect(option)}
                disabled={selected !== null || wrongSelections.includes(option)}
                style={{
                  background: bg,
                  border,
                  borderRadius: '12px',
                  padding: '1rem',
                  fontSize: '1.1rem',
                  fontWeight: '600',
                  color,
                  cursor: selected !== null || wrongSelections.includes(option) ? 'default' : 'pointer',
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
            dir={isExplanationRTL ? 'rtl' : 'ltr'}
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
              textAlign: isExplanationRTL ? 'right' : 'left',
            }}
          >
            {isExplanationRTL ? '💡' : '💡'} {current.explanation}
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
    </>
  )
}
