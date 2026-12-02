'use client'

import { useEffect, useRef, useState, useTransition } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { DEFAULT_QUESTION_COUNT, LANGUAGE_OPTIONS, MAX_QUESTION_COUNT, MIN_QUESTION_COUNT } from '@/lib/constants'
import { getAppLocale } from '@/lib/site-language'
import { DEFAULT_LEARNING_LANGUAGE, getLearningLanguageLabel, isLearningLanguage, LEARNING_LANGUAGE_CONFIG, LEARNING_LANGUAGES, type LearningLanguage } from '@/lib/learning-languages'

const COPY = {
  en: {
    title: 'Create New Game', subtitle: 'Type your content and AI will generate the game instantly', gameTitle: 'Game Title', titlePlaceholder: 'e.g. Animals Vocabulary',
    gameType: 'Game Type', types: [
      ['word_scramble', '🔤', 'Word Scramble', 'Unscramble letters'],
      ['matching_cards', '🃏', 'Matching Cards', 'Match pairs'],
      ['quiz', '❓', 'Quiz', 'Multiple choice'],
      ['fill_blank', '📝', 'Fill in the Blank', 'Complete sentences'],
    ],
    learningLanguage: 'Language to learn', translationLanguage: 'Translation Language', languages: ['Hebrew', 'Arabic', 'Russian', 'French', 'Spanish', 'English'],
    questionCount: 'Number of Questions', questionHelp: `Optional — each new game uses ${DEFAULT_QUESTION_COUNT} by default.`, min: 'min', max: 'max',
    quizMode: 'Quiz Mode', vocabulary: 'Vocabulary', grammar: 'Grammar', wordList: 'Word List', wordListHelp: 'One word or phrase per line',
    sampleQA: 'Grammar Examples & Correct Answers', sampleQAHelp: 'Write 2–3 examples, one per line, in the format “phrase - correct answer”. Sproutlix will turn them into direct multiple-choice questions—not fill-in-the-blank sentences.',
    sentences: 'Sentences', sentencesHelp: 'One sentence per line. Use one or more underscores for the blank, then add a dash and the answer. Spaces around the dash are optional.',
    instructions: 'Instructions', wrong: 'Wrong answer message', finished: 'Finished message', optional: '(optional)',
    generating: 'Generating with AI...', generate: '✨ Generate Game',
    created: 'Your game is ready!', nextStep: 'Want to play it now?', play: 'Play game',
    createAnother: 'Create another game', backToDashboard: 'Return to dashboard', openingDashboard: 'Opening dashboard…',
    setupLoading: 'Loading the previous game setup...', setupReady: 'Previous settings copied. Add a new title and new learning material.',
    setupError: 'We could not copy the previous setup. You can still create a new game below.',
    errors: {
      title: 'Please add a title.', words: 'Please enter a word list.', samples: 'Please enter at least 2 sample questions and answers.', sentences: 'Please enter at least 3 sentences.',
      invalidSentences: 'We could not read three valid sentences. Use one sentence per line: add one or more underscores for the blank, then a dash and the answer. Spaces around the dash are optional. Example: This is _ skirt.-my',
      limit: (limit: number) => `You have reached the limit of ${limit} free games. Please go back to your dashboard.`,
      rate: (seconds: number) => `Please wait ${seconds} seconds before generating another game.`, generic: 'Something went wrong', failed: 'Failed to generate game. Please try again.',
    },
  },
  he: {
    title: 'יצירת משחק חדש', subtitle: 'הזינו את התוכן וה-AI ייצור את המשחק מיד', gameTitle: 'שם המשחק', titlePlaceholder: 'לדוגמה: אוצר מילים — בעלי חיים',
    gameType: 'סוג המשחק', types: [
      ['word_scramble', '🔤', 'ערבוב אותיות', 'מסדרים את האותיות'],
      ['matching_cards', '🃏', 'קלפים תואמים', 'מתאימים זוגות'],
      ['quiz', '❓', 'חידון', 'שאלות אמריקאיות'],
      ['fill_blank', '📝', 'השלמת מילה', 'משלימים משפטים'],
    ],
    learningLanguage: 'השפה שלומדים', translationLanguage: 'שפת התרגום', languages: ['עברית', 'ערבית', 'רוסית', 'צרפתית', 'ספרדית', 'אנגלית'],
    questionCount: 'מספר השאלות', questionHelp: `אופציונלי — כל משחק חדש כולל ${DEFAULT_QUESTION_COUNT} שאלות כברירת מחדל.`, min: 'מינימום', max: 'מקסימום',
    quizMode: 'מצב החידון', vocabulary: 'אוצר מילים', grammar: 'דקדוק', wordList: 'רשימת מילים', wordListHelp: 'מילה או צירוף אחד בכל שורה',
    sampleQA: 'דוגמאות דקדוק ותשובות נכונות', sampleQAHelp: 'כתבו 2–3 דוגמאות, אחת בכל שורה, במבנה „ביטוי - תשובה נכונה”. Sproutlix יהפוך אותן לשאלות אמריקאיות ישירות—ולא למשפטי השלמת מילה.',
    sentences: 'משפטים', sentencesHelp: 'משפט אחד בכל שורה. סמנו את המילה החסרה בקו תחתון אחד או יותר, ואז הוסיפו מקף ואת התשובה. הרווחים סביב המקף אינם חובה.',
    instructions: 'הוראות', wrong: 'הודעה לתשובה שגויה', finished: 'הודעת סיום', optional: '(אופציונלי)',
    generating: 'יוצרים בעזרת AI...', generate: '✨ יצירת המשחק',
    created: 'המשחק מוכן!', nextStep: 'רוצים לשחק עכשיו?', play: 'לשחק עכשיו',
    createAnother: 'ליצור משחק נוסף', backToDashboard: 'לחזור ללוח הבקרה', openingDashboard: 'פותחים את לוח הבקרה…',
    setupLoading: 'טוענים את הגדרות המשחק הקודם...', setupReady: 'ההגדרות הקודמות הועתקו. הוסיפו שם חדש וחומר לימוד חדש.',
    setupError: 'לא הצלחנו להעתיק את ההגדרות הקודמות. עדיין אפשר ליצור משחק חדש בהמשך העמוד.',
    errors: {
      title: 'הוסיפו שם למשחק.', words: 'הזינו רשימת מילים.', samples: 'הזינו לפחות שתי שאלות ותשובות לדוגמה.', sentences: 'הזינו לפחות שלושה משפטים.',
      invalidSentences: 'לא הצלחנו לקרוא שלושה משפטים תקינים. כתבו משפט אחד בכל שורה, סמנו את החסר בקו תחתון אחד או יותר, ואז הוסיפו מקף ואת התשובה. לדוגמה: This is _ skirt.-my',
      limit: (limit: number) => `הגעתם למכסה של ${limit} משחקים חינמיים. חזרו ללוח הבקרה.`,
      rate: (seconds: number) => `המתינו ${seconds} שניות לפני יצירת משחק נוסף.`, generic: 'משהו השתבש', failed: 'יצירת המשחק נכשלה. נסו שוב.',
    },
  },
} as const

export default function CreateGamePage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const locale = getAppLocale(searchParams.get('lang') ?? undefined)
  const copy = COPY[locale]
  const sourceGameId = searchParams.get('from')
  const successDialog = useRef<HTMLDialogElement>(null)
  const titleInput = useRef<HTMLInputElement>(null)
  const [createdGameId, setCreatedGameId] = useState<string | null>(null)
  const [isOpeningDashboard, startDashboardNavigation] = useTransition()

  // Common fields
  const [title, setTitle] = useState('')
  const [learningLanguage, setLearningLanguage] = useState<LearningLanguage>(DEFAULT_LEARNING_LANGUAGE)
  const [translationLanguage, setTranslationLanguage] = useState('Hebrew')
  const [instructions, setInstructions] = useState('')
  const [wrongMessage, setWrongMessage] = useState('')
  const [finishedMessage, setFinishedMessage] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const [setupStatus, setSetupStatus] = useState<'idle' | 'loading' | 'ready' | 'error'>(sourceGameId ? 'loading' : 'idle')

  // Game type
  const [gameType, setGameType] = useState('word_scramble')

  // Word scramble + matching cards + vocabulary quiz
  const [wordList, setWordList] = useState('')

  // Quiz specific
  const [quizMode, setQuizMode] = useState<'vocabulary' | 'grammar'>('vocabulary')
  const [sampleQA, setSampleQA] = useState('')
  const [questionCount, setQuestionCount] = useState(DEFAULT_QUESTION_COUNT)

  // Fill in the blank specific
  const [sentencesRaw, setSentencesRaw] = useState('');

  useEffect(() => {
    if (!sourceGameId) return
    let cancelled = false

    async function loadSetup() {
      setSetupStatus('loading')
      try {
        const response = await fetch(`/api/games/${sourceGameId}`)
        if (!response.ok) throw new Error('setup_load_failed')
        const setup = await response.json() as {
          gameType?: string
          learningLanguage?: string
          translationLanguage?: string
          instructions?: string
          wrongMessage?: string
          finishedMessage?: string
          quizMode?: 'vocabulary' | 'grammar'
          questionCount?: number
        }
        if (cancelled) return

        if (['word_scramble', 'matching_cards', 'quiz', 'fill_blank'].includes(setup.gameType ?? '')) {
          setGameType(setup.gameType!)
        }
        const setupLearningLanguage = isLearningLanguage(setup.learningLanguage)
          ? setup.learningLanguage
          : DEFAULT_LEARNING_LANGUAGE
        setLearningLanguage(setupLearningLanguage)
        if (LANGUAGE_OPTIONS.some(language => language === setup.translationLanguage)) {
          const setupTranslationLanguage = setup.translationLanguage!
          setTranslationLanguage(
            setupTranslationLanguage === setupLearningLanguage
              ? (LANGUAGE_OPTIONS.find(language => language !== setupLearningLanguage) ?? 'Hebrew')
              : setupTranslationLanguage
          )
        }
        setInstructions(setup.instructions ?? '')
        setWrongMessage(setup.wrongMessage ?? '')
        setFinishedMessage(setup.finishedMessage ?? '')
        setQuizMode(setup.quizMode === 'grammar' ? 'grammar' : 'vocabulary')
        if (typeof setup.questionCount === 'number') {
          setQuestionCount(Math.min(MAX_QUESTION_COUNT, Math.max(MIN_QUESTION_COUNT, setup.questionCount)))
        }
        setSetupStatus('ready')
      } catch {
        if (!cancelled) setSetupStatus('error')
      }
    }

    void loadSetup()
    return () => { cancelled = true }
  }, [sourceGameId])

  // Derived state
  const showWordList = gameType !== 'fill_blank' && !(gameType === 'quiz' && quizMode === 'grammar')
  const languageExamples = LEARNING_LANGUAGE_CONFIG[learningLanguage]

  function createAnotherGame() {
    setCreatedGameId(null)
    setTitle('')
    setWordList('')
    successDialog.current?.close()
    titleInput.current?.focus()
  }

  async function handleGenerate() {
    if (isLoading || createdGameId) return
    if (!title.trim()) { setError(copy.errors.title); return }
    if (showWordList) {
      if (!wordList.trim()) { setError(copy.errors.words); return }
    }
    if (gameType === 'quiz' && quizMode === 'grammar') {
      if (!sampleQA.trim()) { setError(copy.errors.samples); return }
    }
    if (gameType === 'fill_blank') {
      if (!sentencesRaw.trim()) { setError(copy.errors.sentences); return }
    }

    setIsLoading(true)
    setError('')

    let sentences: Array<{ sentence: string; correct_answer: string }> = [];

    if (gameType === 'fill_blank') {
      sentences = sentencesRaw
      .split('\n')
      .map(line => line.trim())
      .map(line => {
        // Use the last hyphen-like character as the answer separator. Spaces
        // around it are optional, so both "___ - answer" and "_ -answer" work.
        const match = line.match(/^(.*)[-–—]\s*(\S(?:.*\S)?)\s*$/);
        if (!match) return null;
        return {
          // The game generator uses three underscores internally; accept any
          // run of underscores from the user and normalize it before send.
          sentence: match[1].trim().replace(/_+/g, '___'),
          correct_answer: match[2].trim(),
        };
      })
      .filter((sentence): sentence is { sentence: string; correct_answer: string } =>
        sentence !== null && sentence.sentence.includes('___') && sentence.correct_answer.length > 0
      );

      if (sentences.length < 3) {
        setError(copy.errors.invalidSentences);
        setIsLoading(false);
        return;
      }
    } 

    try {
      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          wordList,
          learningLanguage,
          translationLanguage,
          instructions,
          wrongMessage,
          finishedMessage,
          gameType,
          quizMode,
          sampleQA,
          questionCount,
          sentences,
        }),
      })

      const data = await response.json()
      if (!response.ok) {
        if (data.error === 'insufficient_game_credits') {
          setError(
            copy.errors.limit(data.limit)
          )
        } else if (data.error === 'rate_limited') {
          setError(copy.errors.rate(data.retryAfterSeconds ?? 60))
        } else {
          throw new Error(data.error || copy.errors.generic)
        }
        return
      }

      if (showWordList) {
        setCreatedGameId(data.gameId)
        successDialog.current?.showModal()
      } else {
        router.push(`/play/${data.gameId}?lang=${locale}`)
      }

    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : copy.errors.failed)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="max-w-2xl mx-auto space-y-8">

      <dialog
        ref={successDialog}
        aria-labelledby="game-created-title"
        aria-describedby="game-created-description"
        onCancel={event => {
          event.preventDefault()
          if (!isOpeningDashboard) createAnotherGame()
        }}
        className="m-auto! max-h-[90dvh] w-[min(92vw,28rem)] rounded-2xl bg-white p-6 text-gray-900 shadow-xl backdrop:bg-gray-950/60"
      >
        <h2 id="game-created-title" className="text-xl font-bold">{copy.created}</h2>
        <p id="game-created-description" className="mt-2 text-gray-600">{copy.nextStep}</p>
        <fieldset disabled={isOpeningDashboard} className="mt-5 grid gap-2">
          <button type="button" onClick={() => {
            if (createdGameId) router.push(`/play/${createdGameId}?lang=${locale}`)
          }} className="rounded-xl bg-green-700 px-4 py-3 font-semibold text-white hover:bg-green-800">
            {copy.play}
          </button>
          <button type="button" onClick={createAnotherGame}
            className="rounded-xl border border-green-200 px-4 py-3 font-semibold text-green-800 hover:bg-green-50">
            {copy.createAnother}
          </button>
          <button type="button" onClick={() => startDashboardNavigation(() => router.replace(`/dashboard?lang=${locale}`))}
            className="cursor-pointer rounded-xl border border-gray-300 bg-gray-100 px-4 py-3 font-semibold text-gray-800 transition-colors enabled:hover:bg-gray-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-700 disabled:cursor-wait">
            {isOpeningDashboard ? copy.openingDashboard : copy.backToDashboard}
          </button>
        </fieldset>
        <p role="status" className="sr-only">{isOpeningDashboard ? copy.openingDashboard : ''}</p>
      </dialog>

      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-gray-800">{copy.title}</h2>
        <p className="text-gray-500 mt-1">{copy.subtitle}</p>
      </div>

      {setupStatus !== 'idle' && (
        <div className={`rounded-2xl border px-5 py-4 text-sm font-semibold ${
          setupStatus === 'error'
            ? 'border-amber-200 bg-amber-50 text-amber-800'
            : 'border-green-200 bg-green-50 text-green-800'
        }`} role={setupStatus === 'error' ? 'alert' : 'status'}>
          {setupStatus === 'loading' ? copy.setupLoading : setupStatus === 'ready' ? copy.setupReady : copy.setupError}
        </div>
      )}

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 space-y-6">

        {/* Game Title */}
        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700">{copy.gameTitle}</label>
          <input
            type="text"
            value={title}
            onChange={e => setTitle(e.target.value)}
            ref={titleInput}
            placeholder={copy.titlePlaceholder}
            className="w-full border border-gray-200 rounded-xl px-4 py-3 text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition"
          />
        </div>

        {/* Game Type selector */}
        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700">{copy.gameType}</label>
          <div id="game-type-selector" className="grid grid-cols-3 gap-3">
            {copy.types.map(([value, emoji, label, desc]) => (
              <button
                key={value}
                type="button"
                id={`select-${value}`}
                onClick={() => setGameType(value)}
                className={`p-4 rounded-xl border-2 text-left transition-colors ${
                  gameType === value
                    ? 'border-green-500 bg-green-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <div className="text-2xl mb-1">{emoji}</div>
                <div className="font-semibold text-sm text-gray-800">{label}</div>
                <div className="text-xs text-gray-500 mt-0.5">{desc}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Learning and translation languages */}
        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700">{copy.learningLanguage}</label>
          <select
            value={learningLanguage}
            onChange={e => {
              const next = e.target.value as LearningLanguage
              setLearningLanguage(next)
              if (translationLanguage === next) {
                setTranslationLanguage(LANGUAGE_OPTIONS.find(language => language !== next) ?? 'Hebrew')
              }
            }}
            className="w-full border border-gray-200 rounded-xl px-4 py-3 text-gray-800 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition"
          >
            {LEARNING_LANGUAGES.map(language => (
              <option key={language} value={language}>{getLearningLanguageLabel(language, locale)}</option>
            ))}
          </select>
        </div>

        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700">{copy.translationLanguage}</label>
          <select
            value={translationLanguage}
            onChange={e => setTranslationLanguage(e.target.value)}
            className="w-full border border-gray-200 rounded-xl px-4 py-3 text-gray-800 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition"
          >
            {LANGUAGE_OPTIONS.map((value, index) => value !== learningLanguage && (
              <option key={value} value={value}>{copy.languages[index]}</option>
            ))}
          </select>
        </div>

        {/* Number of items — applies to every game type */}
        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700">
            {copy.questionCount}
          </label>
          <p className="text-xs text-gray-400">
            {copy.questionHelp}
          </p>
          <div id="question-count-selector" className="flex items-center gap-4">
            <input
              type="range"
              min={MIN_QUESTION_COUNT}
              max={MAX_QUESTION_COUNT}
              value={questionCount}
              onChange={e => setQuestionCount(Number(e.target.value))}
              className="flex-1 accent-green-600"
            />
            <span
              id="question-count-display"
              className="w-10 text-center font-black text-xl text-green-700"
            >
              {questionCount}
            </span>
          </div>
          <div className="flex justify-between text-xs text-gray-400 px-0.5">
            <span>{MIN_QUESTION_COUNT} {copy.min}</span>
            <span>{MAX_QUESTION_COUNT} {copy.max}</span>
          </div>
        </div>

        {/* ── Quiz mode toggle (only shown for quiz type) ── */}
        {gameType === 'quiz' && (
          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700">{copy.quizMode}</label>
            <div id="quiz-mode-toggle" className="flex gap-2">
              <button
                type="button"
                id="quiz-mode-vocabulary"
                onClick={() => setQuizMode('vocabulary')}
                className={`flex-1 py-3 rounded-xl border-2 font-semibold text-sm transition-colors ${
                  quizMode === 'vocabulary'
                    ? 'border-green-500 bg-green-50 text-green-700'
                    : 'border-gray-200 text-gray-500 hover:border-gray-300'
                }`}
              >
                📚 {copy.vocabulary}
              </button>
              <button
                type="button"
                id="quiz-mode-grammar"
                onClick={() => setQuizMode('grammar')}
                className={`flex-1 py-3 rounded-xl border-2 font-semibold text-sm transition-colors ${
                  quizMode === 'grammar'
                    ? 'border-green-500 bg-green-50 text-green-700'
                    : 'border-gray-200 text-gray-500 hover:border-gray-300'
                }`}
              >
                ✏️ {copy.grammar}
              </button>
            </div>
          </div>
        )}

        {/* ── Word list (word scramble, matching cards, vocabulary quiz) ── */}
        {showWordList && (
          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700">{copy.wordList}</label>
            <p className="text-xs text-gray-400">{copy.wordListHelp}</p>
            <textarea
              value={wordList}
              onChange={e => setWordList(e.target.value)}
              placeholder={languageExamples.wordListPlaceholder}
              rows={6}
              className="w-full border border-gray-200 rounded-xl px-4 py-3 text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition resize-none font-mono text-sm"
            />
          </div>
        )}

        {/* ── Grammar quiz inputs ── */}
        {gameType === 'quiz' && quizMode === 'grammar' && (
          <>
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">
                {copy.sampleQA}
              </label>
              <p className="text-xs text-gray-400">
                {copy.sampleQAHelp}
              </p>
              <textarea
                value={sampleQA}
                onChange={e => setSampleQA(e.target.value)}
                placeholder={languageExamples.grammarPlaceholder}
                rows={5}
                className="w-full border border-gray-200 rounded-xl px-4 py-3 text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition resize-none text-sm"
              />
            </div>

          </>
        )}

        {/* ── Fill the Blank sentences ── */}
        {gameType === 'fill_blank' && (
          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700">
              {copy.sentences}
            </label>
            <p className="text-xs text-gray-400">
              {copy.sentencesHelp}
            </p>
            <textarea
              value={sentencesRaw}
              onChange={e => setSentencesRaw(e.target.value)}
              placeholder={languageExamples.fillBlankPlaceholder}
              rows={6}
              className="w-full border border-gray-200 rounded-xl px-4 py-3 text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition resize-none text-sm"
            />
          </div>
        )}
        

        {/* Instructions */}
        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700">
            {copy.instructions} <span className="text-gray-400 font-normal">{copy.optional}</span>
          </label>
          <textarea
            value={instructions}
            onChange={e => setInstructions(e.target.value)}
            placeholder="e.g. ראה את המילה בעברית וסדר את האותיות הנכון!"
            rows={2}
            dir="auto"
            className="w-full border border-gray-200 rounded-xl px-4 py-3 text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition resize-none text-sm"
          />
        </div>

        {/* Wrong answer message */}
        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700">
            {copy.wrong} <span className="text-gray-400 font-normal">{copy.optional}</span>
          </label>
          <input
            type="text"
            value={wrongMessage}
            onChange={e => setWrongMessage(e.target.value)}
            placeholder="e.g. !נסה שוב"
            dir="auto"
            className="w-full border border-gray-200 rounded-xl px-4 py-3 text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition"
          />
        </div>

        {/* Finished message */}
        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700">
            {copy.finished} <span className="text-gray-400 font-normal">{copy.optional}</span>
          </label>
          <input
            type="text"
            value={finishedMessage}
            onChange={e => setFinishedMessage(e.target.value)}
            placeholder="e.g. !כל הכבוד, סיימת את המשחק"
            dir="auto"
            className="w-full border border-gray-200 rounded-xl px-4 py-3 text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition"
          />
        </div>

        {/* Error */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-600 rounded-xl px-4 py-3 text-sm">
            {error}
          </div>
        )}

        {/* Generate button */}
        <button
          onClick={handleGenerate}
          disabled={isLoading}
          className="w-full bg-green-600 hover:bg-green-700 disabled:bg-green-300 text-white font-semibold py-4 rounded-xl transition-colors duration-200 text-lg"
        >
          {isLoading ? (
            <span className="flex items-center justify-center gap-2">
              <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24" fill="none">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
              </svg>
              {copy.generating}
            </span>
          ) : copy.generate}
        </button>
      </div>
    </div>
  )
}

