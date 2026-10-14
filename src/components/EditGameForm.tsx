'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import type { AppLocale } from '@/lib/site-language';
import { DEFAULT_LEARNING_LANGUAGE, getLearningLanguageLabel, isLearningLanguage } from '@/lib/learning-languages';
import { scrambleLetters } from '@/lib/game-randomization';

// ── Types ────────────────────────────────────────────────────────────────────

type WordScrambleItem = {
  id: number;
  correct_answer: string;
  scrambled_letters: string[];
  clue: string;
};

type MatchingCardItem = {
  id: number;
  english: string;
  translation: string;
};

type FillBlankItem = {
  id: number;
  sentence: string;
  correct_answer: string;
  wrong_answers: string[];
  explanation: string | null;
};

type QuizItem = {
  id: number;
  question: string;
  correct_answer: string;
  wrong_answers: string[];
  explanation: string | null;
};

type Game = {
  id: string;
  title: string;
  game_type: 'word_scramble' | 'matching_cards' | 'quiz' | 'fill_blank';
  learning_language?: string | null;
  instructions: string | null;
  wrong_message: string | null;
  finished_message: string | null;
  payload: {
    items: WordScrambleItem[] | MatchingCardItem[] | QuizItem[] | FillBlankItem[];
    quiz_mode?: 'vocabulary' | 'grammar';
  };
};

// ── Main component ────────────────────────────────────────────────────────────

export default function EditGameForm({ game, locale }: { game: Game; locale: AppLocale }) {
  const router = useRouter();
  const isHebrew = locale === 'he';
  const t = (english: string, hebrew: string) => isHebrew ? hebrew : english;
  const learningLanguage = isLearningLanguage(game.learning_language)
    ? game.learning_language
    : DEFAULT_LEARNING_LANGUAGE;
  const learningLanguageLabel = getLearningLanguageLabel(learningLanguage, locale);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  // Top-level fields
  const [title, setTitle] = useState(game.title);
  const [instructions, setInstructions] = useState(game.instructions ?? '');
  const [wrongMessage, setWrongMessage] = useState(game.wrong_message ?? '');
  const [finishedMessage, setFinishedMessage] = useState(game.finished_message ?? '');

  // Payload items — deep copy so we can mutate
  const [items, setItems] = useState<
    | WordScrambleItem[]
    | MatchingCardItem[]
    | QuizItem[]
    | FillBlankItem[]
  >(JSON.parse(JSON.stringify(game.payload.items)));

  // ── Handlers ────────────────────────────────────────────────────────────────

  // Generic: update any field of any item by index
  function updateItem(index: number, field: string, value: string) {
    setItems((prev) => {
      const next = [...prev] as Record<string, unknown>[];
      next[index] = { ...next[index], [field]: value };
      return next as typeof prev;
    });
  }

  // Word scramble: when the user edits correct_answer, auto-rebuild scrambled_letters
  function updateWordScrambleAnswer(index: number, newAnswer: string) {
    setItems((prev) => {
      const next = [...prev] as WordScrambleItem[];
      const letters = scrambleLetters(newAnswer);
      next[index] = { ...next[index], correct_answer: newAnswer, scrambled_letters: letters };
      return next;
    });
  }

  // Quiz / fill-blank: update one wrong answer in the wrong_answers array
  function updateWrongAnswer(itemIndex: number, wrongIndex: number, value: string) {
    setItems((prev) => {
      const next = [...prev] as Array<WordScrambleItem | MatchingCardItem | QuizItem | FillBlankItem>;
      // Narrow the item to one that has wrong_answers (QuizItem | FillBlankItem)
      const item = next[itemIndex] as QuizItem | FillBlankItem;
      const wrongAnswers = [...item.wrong_answers];
      wrongAnswers[wrongIndex] = value;
      next[itemIndex] = { ...item, wrong_answers: wrongAnswers };
      return next as typeof prev;
    });
  }

  // ── Save ─────────────────────────────────────────────────────────────────────

  async function handleSave() {
    setSaving(true);
    setError('');
    setSuccess(false);

    const updatedPayload = {
      ...game.payload,
      items,
    };

    const res = await fetch(`/api/games/${game.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title,
        instructions,
        wrongMessage,
        finishedMessage,
        payload: updatedPayload,
      }),
    });

    setSaving(false);

    if (!res.ok) {
      setError(t('Failed to save. Please try again.', 'השמירה נכשלה. נסו שוב.'));
      return;
    }

    setSuccess(true);
    // Bounce back to dashboard after a short success flash
    setTimeout(() => router.push(`/dashboard?lang=${locale}`), 1500);
  }

  // ── Render ───────────────────────────────────────────────────────────────────

  const inputStyle = {
    width: '100%',
    padding: '0.5rem 0.75rem',
    border: '1px solid #d1d5db',
    borderRadius: '8px',
    fontSize: '0.95rem',
    outline: 'none',
    boxSizing: 'border-box' as const,
  };

  const labelStyle = {
    display: 'block',
    fontWeight: '600',
    color: '#374151',
    marginBottom: '0.35rem',
    fontSize: '0.9rem',
  };

  const sectionStyle = {
    marginBottom: '1.5rem',
  };

  const itemCardStyle = {
    background: '#f9fafb',
    border: '1px solid #e5e7eb',
    borderRadius: '12px',
    padding: '1rem',
    marginBottom: '0.75rem',
  };

  return (
    <div id="edit-game-form">

      {/* ── Top-level fields ── */}
      <div id="edit-title-section" style={sectionStyle}>
        <label style={labelStyle}>{t('Game Title', 'שם המשחק')}</label>
        <input
          id="edit-title-input"
          style={inputStyle}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
      </div>

      <div id="edit-instructions-section" style={sectionStyle}>
        <label style={labelStyle}>{t('Instructions (optional)', 'הוראות (אופציונלי)')}</label>
        <textarea
          id="edit-instructions-input"
          style={{ ...inputStyle, minHeight: '80px', resize: 'vertical' }}
          value={instructions}
          onChange={(e) => setInstructions(e.target.value)}
        />
      </div>

      <div id="edit-wrong-message-section" style={sectionStyle}>
        <label style={labelStyle}>{t('Wrong Answer Message (optional)', 'הודעה לתשובה שגויה (אופציונלי)')}</label>
        <input
          id="edit-wrong-message-input"
          style={inputStyle}
          value={wrongMessage}
          onChange={(e) => setWrongMessage(e.target.value)}
        />
      </div>

      <div id="edit-finished-message-section" style={sectionStyle}>
        <label style={labelStyle}>{t('Finished Message (optional)', 'הודעת סיום (אופציונלי)')}</label>
        <input
          id="edit-finished-message-input"
          style={inputStyle}
          value={finishedMessage}
          onChange={(e) => setFinishedMessage(e.target.value)}
        />
      </div>

      <hr style={{ border: 'none', borderTop: '1px solid #e5e7eb', margin: '1.5rem 0' }} />

      {/* ── Game-type-specific item editor ── */}

      {game.game_type === 'word_scramble' && (
        <div id="edit-word-scramble-items">
          <h2 style={{ fontWeight: '700', color: '#15803d', marginBottom: '1rem' }}>
            {t('Words', 'מילים')} ({items.length})
          </h2>
          {(items as WordScrambleItem[]).map((item, i) => (
            <div key={item.id} id={`edit-word-item-${i}`} style={itemCardStyle}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                <div>
                  <label style={labelStyle}>{isHebrew ? `מילה ב${learningLanguageLabel}` : `${learningLanguageLabel} word`}</label>
                  <input
                    style={inputStyle}
                    value={item.correct_answer}
                    onChange={(e) => updateWordScrambleAnswer(i, e.target.value)}
                  />
                  <p style={{ fontSize: '0.75rem', color: '#9ca3af', marginTop: '0.25rem' }}>
                    {t('Scrambled letters auto-update', 'האותיות המעורבבות מתעדכנות אוטומטית')}
                  </p>
                </div>
                <div>
                  <label style={labelStyle}>{t('Translation (clue)', 'תרגום (רמז)')}</label>
                  <input
                    style={inputStyle}
                    value={item.clue}
                    onChange={(e) => updateItem(i, 'clue', e.target.value)}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {game.game_type === 'matching_cards' && (
        <div id="edit-matching-cards-items">
          <h2 style={{ fontWeight: '700', color: '#15803d', marginBottom: '1rem' }}>
            {t('Word Pairs', 'זוגות מילים')} ({items.length})
          </h2>
          {(items as MatchingCardItem[]).map((item, i) => (
            <div key={item.id} id={`edit-card-item-${i}`} style={itemCardStyle}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                <div>
                  <label style={labelStyle}>{learningLanguageLabel}</label>
                  <input
                    style={inputStyle}
                    value={item.english}
                    onChange={(e) => updateItem(i, 'english', e.target.value)}
                  />
                </div>
                <div>
                  <label style={labelStyle}>{t('Translation', 'תרגום')}</label>
                  <input
                    style={inputStyle}
                    value={item.translation}
                    onChange={(e) => updateItem(i, 'translation', e.target.value)}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {game.game_type === 'quiz' && (
        <div id="edit-quiz-items">
          <h2 style={{ fontWeight: '700', color: '#15803d', marginBottom: '1rem' }}>
            {t('Questions', 'שאלות')} ({items.length})
          </h2>
          {(items as QuizItem[]).map((item, i) => (
            <div key={item.id} id={`edit-quiz-item-${i}`} style={itemCardStyle}>
              <div style={{ marginBottom: '0.75rem' }}>
                <label style={labelStyle}>{t('Question', 'שאלה')}</label>
                <input
                  style={inputStyle}
                  value={item.question}
                  onChange={(e) => updateItem(i, 'question', e.target.value)}
                />
              </div>
              <div style={{ marginBottom: '0.75rem' }}>
                <label style={labelStyle}>{t('Correct Answer', 'תשובה נכונה')}</label>
                <input
                  style={inputStyle}
                  value={item.correct_answer}
                  onChange={(e) => updateItem(i, 'correct_answer', e.target.value)}
                />
              </div>
              <div style={{ marginBottom: '0.75rem' }}>
                <label style={labelStyle}>{t('Wrong Answers', 'תשובות שגויות')}</label>
                {item.wrong_answers.map((wa, wi) => (
                  <input
                    key={wi}
                    style={{ ...inputStyle, marginBottom: '0.4rem' }}
                    value={wa}
                    onChange={(e) => updateWrongAnswer(i, wi, e.target.value)}
                    placeholder={isHebrew ? `תשובה שגויה ${wi + 1}` : `Wrong answer ${wi + 1}`}
                  />
                ))}
              </div>
              {game.payload.quiz_mode === 'grammar' && (
                <div>
                  <label style={labelStyle}>{t('Explanation (optional)', 'הסבר (אופציונלי)')}</label>
                  <textarea
                    style={{ ...inputStyle, minHeight: '60px', resize: 'vertical' }}
                    value={item.explanation ?? ''}
                    onChange={(e) => updateItem(i, 'explanation', e.target.value)}
                  />
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {game.game_type === 'fill_blank' && (
        <div id="edit-fill-blank-items">
          <h2 style={{ fontWeight: '700', color: '#15803d', marginBottom: '1rem' }}>
            {t('Sentences', 'משפטים')} ({items.length})
          </h2>
          {(items as FillBlankItem[]).map((item, i) => (
            <div key={item.id} id={`edit-fill-blank-item-${i}`} style={itemCardStyle}>

              <div style={{ marginBottom: '0.75rem' }}>
                <label style={labelStyle}>{t('Sentence (use ___ for the blank)', 'משפט (השתמשו ב-___ לסימון החסר)')}</label>
                <input
                  style={inputStyle}
                  value={item.sentence}
                  onChange={(e) => updateItem(i, 'sentence', e.target.value)}
                />
              </div>

              <div style={{ marginBottom: '0.75rem' }}>
                <label style={labelStyle}>{t('Correct Answer', 'תשובה נכונה')}</label>
                <input
                  style={inputStyle}
                  value={item.correct_answer}
                  onChange={(e) => updateItem(i, 'correct_answer', e.target.value)}
                />
              </div>

              <div style={{ marginBottom: '0.75rem' }}>
                <label style={labelStyle}>{t('Wrong Answers', 'תשובות שגויות')}</label>
                {item.wrong_answers.map((wa, wi) => (
                  <input
                    key={wi}
                    style={{ ...inputStyle, marginBottom: '0.4rem' }}
                    value={wa}
                    onChange={(e) => updateWrongAnswer(i, wi, e.target.value)}
                    placeholder={isHebrew ? `תשובה שגויה ${wi + 1}` : `Wrong answer ${wi + 1}`}
                  />
                ))}
              </div>

              <div>
                <label style={labelStyle}>{t('Explanation (optional)', 'הסבר (אופציונלי)')}</label>
                <textarea
                  style={{ ...inputStyle, minHeight: '60px', resize: 'vertical' }}
                  value={item.explanation ?? ''}
                  onChange={(e) => updateItem(i, 'explanation', e.target.value)}
                />
              </div>

            </div>
          ))}
        </div>
      )}

      {/* ── Save button ── */}
      <div id="edit-save-section" style={{ marginTop: '2rem' }}>
        {error && (
          <p style={{ color: '#dc2626', marginBottom: '0.75rem', fontSize: '0.9rem' }}>{error}</p>
        )}
        {success && (
          <p style={{ color: '#16a34a', marginBottom: '0.75rem', fontSize: '0.9rem' }}>
            {t('Saved! Returning to dashboard...', 'נשמר! חוזרים ללוח הבקרה...')}
          </p>
        )}
        <div style={{ display: 'flex', gap: '1rem' }}>
          <button
            id="edit-save-button"
            onClick={handleSave}
            disabled={saving}
            style={{
              background: saving ? '#9ca3af' : '#16a34a',
              color: '#ffffff',
              border: 'none',
              borderRadius: '10px',
              padding: '0.75rem 2rem',
              fontWeight: '700',
              fontSize: '1rem',
              cursor: saving ? 'not-allowed' : 'pointer',
            }}
          >
            {saving ? t('Saving...', 'שומרים...') : t('Save Changes', 'שמירת השינויים')}
          </button>
          <button
            id="edit-cancel-button"
            onClick={() => router.push(`/dashboard?lang=${locale}`)}
            style={{
              background: '#f3f4f6',
              color: '#374151',
              border: '1px solid #d1d5db',
              borderRadius: '10px',
              padding: '0.75rem 1.5rem',
              fontWeight: '600',
              fontSize: '1rem',
              cursor: 'pointer',
            }}
          >
            {t('Cancel', 'ביטול')}
          </button>
        </div>
      </div>
    </div>
  );
}
