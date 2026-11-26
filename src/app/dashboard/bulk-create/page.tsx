'use client';

import { useState, useRef } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import BulkWordReview from '@/components/BulkWordReview';
import PracticeSessionBuilder from '@/components/PracticeSessionBuilder';
import { getAppLocale } from '@/lib/site-language';
import { DEFAULT_LEARNING_LANGUAGE, getLearningLanguageLabel, LEARNING_LANGUAGES, type LearningLanguage } from '@/lib/learning-languages';
import {
  DEFAULT_BULK_GAME_TYPES,
  DEFAULT_QUESTION_COUNT,
  GAME_TYPE_OPTIONS,
  LANGUAGE_OPTIONS,
  MAX_LIST_GAME_COUNT,
  MAX_QUESTION_COUNT,
  type BulkGameType,
} from '@/lib/constants';

type FlaggedWord = { word: string; reason: string };

type CreatedGame = { id: string; title: string; gameType: string };
type FailedGame = { title: string; gameType: string; error: string };

type Step = 1 | 2 | 3 | 4 | 5;

function suggestedListGameCount(wordCount: number) {
  return wordCount > DEFAULT_QUESTION_COUNT
    ? Math.min(MAX_LIST_GAME_COUNT, Math.ceil(wordCount / DEFAULT_QUESTION_COUNT))
    : 1;
}

export default function BulkCreatePage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const locale = getAppLocale(searchParams.get('lang') ?? undefined);
  const isHebrew = locale === 'he';
  const t = (english: string, hebrew: string) => isHebrew ? hebrew : english;
  const fileInputRef = useRef<HTMLInputElement>(null);

  // ── State ────────────────────────────────────────────────────────────────
  const [step, setStep] = useState<Step>(1);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  // Step 1
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [learningLanguage, setLearningLanguage] = useState<LearningLanguage>(DEFAULT_LEARNING_LANGUAGE);

  // Step 2 — results from extraction
  const [words, setWords] = useState<string[]>([]);
  const [summary, setSummary] = useState('');
  const [flagged, setFlagged] = useState<FlaggedWord[]>([]);
  const [removedWords, setRemovedWords] = useState<Set<string>>(new Set());

  // Step 3 — config
  const [titlePrefix, setTitlePrefix] = useState('');
  const [gameTypes, setGameTypes] = useState<BulkGameType[]>(DEFAULT_BULK_GAME_TYPES);
  const [listGameCount, setListGameCount] = useState(1);
  const [translationLanguage, setTranslationLanguage] = useState('Hebrew');

  // Step 5 — results
  const [createdGames, setCreatedGames] = useState<CreatedGame[]>([]);
  const [failures, setFailures] = useState<FailedGame[]>([]);
  const [allLinksCopied, setAllLinksCopied] = useState(false);
  const [showPracticeBuilder, setShowPracticeBuilder] = useState(false);

  // ── Derived ──────────────────────────────────────────────────────────────
  const finalWords = words.filter(w => !removedWords.has(w));
  const shouldAskGameCount = finalWords.length > DEFAULT_QUESTION_COUNT;
  const minimumListGameCount = shouldAskGameCount
    ? Math.max(2, Math.ceil(finalWords.length / MAX_QUESTION_COUNT))
    : 1;
  const maximumListGameCount = Math.min(MAX_LIST_GAME_COUNT, Math.max(minimumListGameCount, finalWords.length));
  const effectiveListGameCount = shouldAskGameCount
    ? Math.min(maximumListGameCount, Math.max(minimumListGameCount, listGameCount))
    : 1;
  const estimatedGames = effectiveListGameCount * gameTypes.length;

  // ── Step 1: Upload & Extract ─────────────────────────────────────────────
  async function handleUpload() {
    if (!selectedFile) return;
    setIsLoading(true);
    setError('');

    const formData = new FormData();
    formData.append('file', selectedFile);
    formData.append('learningLanguage', learningLanguage);

    try {
      const res = await fetch('/api/extract-words', { method: 'POST', body: formData });
      const data = await res.json();
      if (!res.ok) {
        if (data.error === 'rate_limited') throw new Error(t(`Please wait ${data.retryAfterSeconds ?? 60} seconds before processing another file.`, `המתינו ${data.retryAfterSeconds ?? 60} שניות לפני עיבוד קובץ נוסף.`));
        throw new Error(data.error || t('Extraction failed', 'חילוץ המילים נכשל'));
      }

      setWords(data.words);
      setSummary(data.summary);
      setFlagged(data.flagged ?? []);
      setRemovedWords(new Set());
      setListGameCount(suggestedListGameCount(data.words.length));

      // Skip step 2 if nothing flagged
      setStep(data.flagged?.length > 0 ? 2 : 3);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : t('Failed to process file', 'עיבוד הקובץ נכשל'));
    } finally {
      setIsLoading(false);
    }
  }

  // ── Step 3 → 4: Generate ─────────────────────────────────────────────────
  async function handleGenerate() {
    if (!titlePrefix.trim()) { setError(t('Please enter a title prefix.', 'הזינו תחילית לשם המשחק.')); return; }
    if (gameTypes.length === 0) { setError(t('Please select at least one game type.', 'בחרו לפחות סוג משחק אחד.')); return; }
    setStep(4);
    setIsLoading(true);
    setError('');
    setFailures([]);

    try {
      const res = await fetch('/api/bulk-generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          words: finalWords,
          gameTypes,
          listGameCount: effectiveListGameCount,
          titlePrefix: titlePrefix.trim(),
          learningLanguage,
          translationLanguage,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        if (data.error === 'insufficient_game_credits') {
          setError(
            t(
              `You have ${data.remaining} game credit${data.remaining === 1 ? '' : 's'} remaining, but this would create ${data.needed} games. Reduce the number of games in this batch.`,
              `נותרו לכם ${data.remaining} קרדיטים למשחקים, אך הפעולה תיצור ${data.needed} משחקים. צמצמו את מספר המשחקים באוסף.`
            )
          );
          setStep(3);
          return;
        }
        if (data.error === 'rate_limited') {
          setError(t(`Please wait ${data.retryAfterSeconds ?? 60} seconds before generating another batch.`, `המתינו ${data.retryAfterSeconds ?? 60} שניות לפני יצירת אוסף נוסף.`));
          setStep(3);
          return;
        }
        throw new Error(data.error || t('Generation failed', 'יצירת המשחקים נכשלה'));
      }

      setCreatedGames(data.games);
      setFailures(data.failures ?? []);
      setStep(5);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : t('Generation failed', 'יצירת המשחקים נכשלה'));
      setStep(3);
    } finally {
      setIsLoading(false);
    }
  }

  // ── Copy all links ───────────────────────────────────────────────────────
  function copyAllLinks() {
    const base = window.location.origin;
    const text = createdGames
      .map(g => `${g.title}: ${base}/play/${g.id}?lang=${locale}`)
      .join('\n');
    navigator.clipboard.writeText(text);
    setAllLinksCopied(true);
    setTimeout(() => setAllLinksCopied(false), 2000);
  }

  function copyLink(game: CreatedGame) {
    navigator.clipboard.writeText(`${window.location.origin}/play/${game.id}?lang=${locale}`);
  }

  // ── Render ───────────────────────────────────────────────────────────────

  const cardClass = 'bg-white rounded-2xl shadow-sm border border-gray-100 p-6 space-y-5';

  return (
    <div className="max-w-2xl mx-auto space-y-6">

      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-gray-800">{t('Bulk Game Creator', 'יצירת כמה משחקים יחד')}</h2>
        <p className="text-gray-500 mt-1">
          {t('Upload a word list and create multiple games at once', 'העלו רשימת מילים וצרו כמה משחקים בפעולה אחת')}
        </p>
      </div>

      {/* Step indicators */}
      <div className="flex items-center gap-2">
        {[1, 2, 3, 4, 5].map((s) => (
          <div key={s} className="flex items-center gap-2">
            <div
              className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-black transition-colors ${
                step === s
                  ? 'bg-green-600 text-white'
                  : step > s
                  ? 'bg-green-200 text-green-700'
                  : 'bg-gray-100 text-gray-400'
              }`}
            >
              {step > s ? '✓' : s}
            </div>
            {s < 5 && (
              <div className={`h-0.5 w-6 ${step > s ? 'bg-green-300' : 'bg-gray-200'}`} />
            )}
          </div>

        ))}
        <span className="ml-2 text-sm text-gray-400">
          {step === 1 && t('Upload file', 'העלאת קובץ')}
          {step === 2 && t('Review flagged words', 'בדיקת מילים שסומנו')}
          {step === 3 && t('Configure games', 'הגדרת המשחקים')}
          {step === 4 && t('Generating...', 'יוצרים...')}
          {step === 5 && t('Done!', 'הסתיים!')}
        </span>
      </div>

      {/* ── STEP 1: Upload ── */}
      {step === 1 && (
        <div className={cardClass}>
          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700">
              {t('Language to learn', 'השפה שלומדים')}
            </label>
            <select
              value={learningLanguage}
              onChange={event => {
                const next = event.target.value as LearningLanguage;
                setLearningLanguage(next);
                if (translationLanguage === next) {
                  setTranslationLanguage(LANGUAGE_OPTIONS.find(language => language !== next) ?? 'Hebrew');
                }
              }}
              className="w-full border border-gray-200 rounded-xl px-4 py-3 text-gray-800 focus:outline-none focus:ring-2 focus:ring-green-500 transition"
            >
              {LEARNING_LANGUAGES.map(language => (
                <option key={language} value={language}>{getLearningLanguageLabel(language, locale)}</option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700">
              {t('Upload your word list', 'העלו את רשימת המילים')}
            </label>
            <p className="text-xs text-gray-400">
              {t('Accepted: images (JPG, PNG), PDF, Word documents (DOCX), or text files (TXT, CSV)', 'אפשר להעלות תמונות (JPG, PNG), קובצי PDF, מסמכי Word ‏(DOCX) או קובצי טקסט (TXT, CSV)')}
            </p>

            <div
              className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-colors ${
                selectedFile
                  ? 'border-green-400 bg-green-50'
                  : 'border-gray-300 hover:border-green-400 hover:bg-green-50'
              }`}
              onClick={() => fileInputRef.current?.click()}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*,.pdf,.doc,.docx,.txt,.csv"
                capture="environment"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) { setSelectedFile(file); setError(''); }
                }}
              />
              {selectedFile ? (
                <div className="space-y-1">
                  <div className="text-3xl">📄</div>
                  <p className="font-semibold text-green-700">{selectedFile.name}</p>
                  <p className="text-xs text-gray-400">
                    {(selectedFile.size / 1024).toFixed(1)} KB — {t('tap to change', 'לחצו כדי להחליף')}
                  </p>
                </div>
              ) : (
                <div className="space-y-2">
                  <div className="text-4xl">📁</div>
                  <p className="font-semibold text-gray-600">{t('Tap to upload or take a photo', 'לחצו להעלאת קובץ או לצילום תמונה')}</p>
                  <p className="text-xs text-gray-400">
                    {t('On mobile, this opens your camera or file picker', 'בטלפון ייפתחו המצלמה או בורר הקבצים')}
                  </p>
                </div>
              )}
            </div>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-600 rounded-xl px-4 py-3 text-sm">
              {error}
            </div>
          )}

          <button
            onClick={handleUpload}
            disabled={!selectedFile || isLoading}
            className="w-full bg-green-600 hover:bg-green-700 disabled:bg-green-300 text-white font-semibold py-4 rounded-xl transition-colors text-lg"
          >
            {isLoading ? (
              <span className="flex items-center justify-center gap-2">
                <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                </svg>
                {t('Extracting words...', 'מחלצים מילים...')}
              </span>
            ) : t('🔍 Extract Words', '🔍 חילוץ מילים')}
          </button>
        </div>
      )}

      {/* ── STEP 2: Flagged words review ── */}
      {step === 2 && (
          <BulkWordReview
            locale={locale}
            wordCount={words.length}
            summary={summary}
            flagged={flagged}
            removedWords={removedWords}
            onToggleWord={(word, include) => {
            setRemovedWords(prev => {
                const next = new Set(prev);
                if (include) next.delete(word);
                else next.add(word);
                return next;
            });
            }}
            onContinue={() => {
              setListGameCount(suggestedListGameCount(finalWords.length));
              setStep(3);
            }}
        />
      )}

      {/* ── STEP 3: Configure ── */}
      {step === 3 && (
        <div className={cardClass}>

          {/* Summary reminder */}
          <div className="bg-blue-50 border border-blue-200 rounded-xl px-4 py-3">
            <p className="text-sm text-blue-800">
              <span className="font-semibold">{finalWords.length} {t('words', 'מילים')}</span> — {summary}
            </p>
          </div>

          {/* Title prefix */}
          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700">
              {t('Game Title Prefix', 'תחילית לשם המשחק')}
            </label>
            <p className="text-xs text-gray-400">
              {t('For example: “Animals Unit — Matching Cards”. A group number is added only when list splitting is enabled.', 'לדוגמה: „יחידת בעלי חיים — קלפים תואמים”. מספר קבוצה יתווסף רק אם הרשימה מחולקת.')}
            </p>
            <input
              type="text"
              value={titlePrefix}
              onChange={e => setTitlePrefix(e.target.value)}
              placeholder={t('e.g. Animals Unit', 'לדוגמה: יחידת בעלי חיים')}
              className="w-full border border-gray-200 rounded-xl px-4 py-3 text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition"
            />
          </div>

          {/* Game types */}
          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700">{t('Game Types', 'סוגי משחקים')}</label>
            <div className="flex flex-col gap-2">
              {GAME_TYPE_OPTIONS.map(opt => (
                <label key={opt.value} className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={gameTypes.includes(opt.value)}
                    onChange={() => {
                      setGameTypes(prev => prev.includes(opt.value)
                        ? prev.filter(type => type !== opt.value)
                        : [...prev, opt.value]
                      );
                    }}
                    className="w-4 h-4 accent-green-600"
                  />
                  <span className="text-sm font-medium text-gray-700">{
                    isHebrew
                      ? ({ word_scramble: 'ערבוב אותיות', matching_cards: 'קלפים תואמים', quiz: 'חידון', fill_blank: 'השלמת מילה' } as Record<string, string>)[opt.value] ?? opt.label
                      : opt.label
                  }</span>
                </label>
              ))}
            </div>
          </div>


          {/* Long-list split count */}
          {shouldAskGameCount && (
            <div className="space-y-3 rounded-xl border-2 border-green-200 bg-green-50 p-4">
              <div>
                <label htmlFor="list-game-count" className="block text-sm font-bold text-green-900">
                  {t('How many games should this word list be split between?', 'לכמה קבוצות משחקים לחלק את רשימת המילים?')}
                </label>
                <p className="mt-1 text-xs leading-5 text-green-800/70">
                  {t(
                    `You have ${finalWords.length} words. They will be distributed evenly, with every word assigned to one group.`,
                    `יש ברשימה ${finalWords.length} מילים. הן יחולקו באופן שווה, וכל מילה תשויך לקבוצה אחת.`
                  )}
                </p>
              </div>
              <div className="flex items-center gap-4">
                <input
                  id="list-game-count"
                  type="number"
                  min={minimumListGameCount}
                  max={maximumListGameCount}
                  value={effectiveListGameCount}
                  onChange={event => setListGameCount(Number(event.currentTarget.value))}
                  className="w-24 rounded-xl border border-green-300 bg-white px-4 py-3 text-center text-lg font-black text-green-800 focus:outline-none focus:ring-2 focus:ring-green-500"
                />
                <p className="text-sm text-green-900">
                  {isHebrew
                    ? `${effectiveListGameCount} קבוצות מילים × ${gameTypes.length} סוגי משחק שנבחרו`
                    : `${effectiveListGameCount} word group${effectiveListGameCount !== 1 ? 's' : ''} × ${gameTypes.length} selected type${gameTypes.length !== 1 ? 's' : ''}`}
                </p>
              </div>
              <p className="text-xs text-green-800/70">
                {t(
                  `Minimum ${minimumListGameCount} so every source word fits within the maximum of ${MAX_QUESTION_COUNT} items per game.`,
                  `נדרשות לפחות ${minimumListGameCount} קבוצות כדי שכל מילות המקור ייכנסו למגבלה של ${MAX_QUESTION_COUNT} פריטים במשחק.`
                )}
              </p>
            </div>
          )}

          {/* Translation language */}
          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700">
              {t('Translation Language', 'שפת התרגום')}
            </label>
            <select
              value={translationLanguage}
              onChange={e => setTranslationLanguage(e.target.value)}
              className="w-full border border-gray-200 rounded-xl px-4 py-3 text-gray-800 focus:outline-none focus:ring-2 focus:ring-green-500 transition"
            >
              {LANGUAGE_OPTIONS.map((lang, index) => lang !== learningLanguage && (
                <option key={lang} value={lang}>{isHebrew ? ['עברית', 'ערבית', 'רוסית', 'צרפתית', 'ספרדית', 'אנגלית'][index] : lang}</option>
              ))}
            </select>
          </div>

          {/* Live estimate */}
          <div className="bg-gray-50 rounded-xl px-4 py-3 text-sm text-gray-600">
            📊 {isHebrew
              ? `${effectiveListGameCount} קבוצות מילים × ${gameTypes.length} סוגים = `
              : `${effectiveListGameCount} word group${effectiveListGameCount !== 1 ? 's' : ''} × ${gameTypes.length} type${gameTypes.length !== 1 ? 's' : ''} = `}
            <span className="font-black text-green-700">{isHebrew
              ? `${estimatedGames} ${estimatedGames === 1 ? 'משחק' : 'משחקים'}`
              : `${estimatedGames} game${estimatedGames === 1 ? '' : 's'}`}</span>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-600 rounded-xl px-4 py-3 text-sm">
              {error}
            </div>
          )}

          <button
            onClick={handleGenerate}
            disabled={gameTypes.length === 0 || !titlePrefix.trim()}
            className="w-full bg-green-600 hover:bg-green-700 disabled:bg-green-300 text-white font-semibold py-4 rounded-xl transition-colors text-lg"
          >
            {isHebrew
              ? `✨ יצירת ${estimatedGames} ${estimatedGames === 1 ? 'משחק' : 'משחקים'}`
              : `✨ Generate ${estimatedGames} Game${estimatedGames === 1 ? '' : 's'}`}
          </button>
        </div>
      )}

      {/* ── STEP 4: Generating ── */}
      {step === 4 && (
        <div className={cardClass}>
          <div className="text-center space-y-6 py-8">
            <div className="text-5xl">⚙️</div>
            <div>
              <p className="text-xl font-bold text-gray-800">{t('Creating your games...', 'יוצרים את המשחקים שלכם...')}</p>
              <p className="text-gray-500 mt-1">
                {t('This may take a minute. Please don’t close this page.', 'התהליך עשוי להימשך כדקה. אל תסגרו את העמוד.')}
              </p>
            </div>
            <svg className="animate-spin h-10 w-10 mx-auto text-green-600" viewBox="0 0 24 24" fill="none">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
            </svg>
          </div>
        </div>
      )}

      {/* ── STEP 5: Links popup ── */}
      {step === 5 && (
        <div className={cardClass}>
          <div className="text-center space-y-1">
            <div className="text-4xl">🎉</div>
            <h3 className="text-xl font-bold text-gray-800">
              {isHebrew ? `נוצרו ${createdGames.length} משחקים!` : `${createdGames.length} games created!`}
            </h3>
            <p className="text-sm text-gray-500">
              {t('Share these links with your child', 'שתפו את הקישורים האלה עם ילדכם')}
            </p>
          </div>

          {failures.length > 0 && (
            <div className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 text-sm text-amber-800">
              <p className="font-semibold">{isHebrew ? `לא הצלחנו ליצור ${failures.length} משחקים.` : `${failures.length} game${failures.length === 1 ? '' : 's'} could not be created.`}</p>
              <p className="mt-1">{t('You can try generating those games again.', 'אפשר לנסות ליצור שוב את המשחקים האלה.')}</p>
            </div>
          )}

          {createdGames.length > 0 && (
            <button
              type="button"
              onClick={() => setShowPracticeBuilder(true)}
              className="w-full rounded-xl bg-blue-600 py-3 font-semibold text-white transition-colors hover:bg-blue-700"
            >
              {t('🎯 Create one practice session from all games', '🎯 יצירת תרגול אחד מכל המשחקים')}
            </button>
          )}

          {/* Copy all */}
          <button
            onClick={copyAllLinks}
            className="w-full border-2 border-green-500 text-green-700 font-semibold py-3 rounded-xl hover:bg-green-50 transition-colors"
          >
            {allLinksCopied ? t('✅ Copied!', '✅ הועתק!') : t('📋 Copy All Links', '📋 העתקת כל הקישורים')}
          </button>

          {/* Individual games */}
          <div className="space-y-2 max-h-72 overflow-y-auto">
            {createdGames.map((game) => (
              <div
                key={game.id}
                className="flex items-center justify-between gap-3 p-3 bg-gray-50 rounded-xl border border-gray-200"
              >
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-gray-800 truncate">{game.title}</p>
                  <p className="text-xs text-gray-400 truncate">
                    /play/{game.id}
                  </p>
                </div>
                <button
                  onClick={() => copyLink(game)}
                  className="flex-shrink-0 text-xs bg-white border border-gray-300 text-gray-600 font-medium px-3 py-1.5 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  {t('Copy', 'העתקה')}
                </button>
              </div>
            ))}
          </div>

          {/* Actions */}
          <div className="flex gap-3">
            <button
              onClick={() => router.push(`/dashboard?lang=${locale}`)}
              className="flex-1 bg-green-600 hover:bg-green-700 text-white font-semibold py-3 rounded-xl transition-colors"
            >
              {t('Go to Dashboard', 'מעבר ללוח הבקרה')}
            </button>
            <button
              onClick={() => {
                setStep(1);
                setSelectedFile(null);
                setWords([]);
                setSummary('');
                setFlagged([]);
                setCreatedGames([]);
                setTitlePrefix('');
                setGameTypes(DEFAULT_BULK_GAME_TYPES);
                setListGameCount(1);
                setShowPracticeBuilder(false);
                setError('');
              }}
              className="flex-1 border border-gray-300 text-gray-600 font-semibold py-3 rounded-xl hover:bg-gray-50 transition-colors"
            >
              {t('Create More', 'יצירת משחקים נוספים')}
            </button>
          </div>
        </div>
      )}
      {showPracticeBuilder && (
        <PracticeSessionBuilder
          games={createdGames.map(({ id, title }) => ({ id, title }))}
          locale={locale}
          onClose={() => setShowPracticeBuilder(false)}
        />
      )}
    </div>
  );
}
