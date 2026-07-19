'use client';

type FlaggedWord = { word: string; reason: string };

type Props = {
  wordCount: number;
  summary: string;
  flagged: FlaggedWord[];
  removedWords: Set<string>;
  onToggleWord: (word: string, include: boolean) => void;
  onContinue: () => void;
};

export default function BulkWordReview({
  wordCount,
  summary,
  flagged,
  removedWords,
  onToggleWord,
  onContinue,
}: Props) {
  const finalCount = wordCount - removedWords.size;

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 space-y-5">

      {/* Summary */}
      <div className="bg-green-50 border border-green-200 rounded-xl px-4 py-3">
        <p className="text-sm font-semibold text-green-800">
          ✅ {wordCount} words extracted
        </p>
        <p className="text-sm text-green-700 mt-0.5">{summary}</p>
      </div>

      {/* Flagged words */}
      <div className="space-y-2">
        <p className="text-sm font-medium text-gray-700">
          ⚠️ {flagged.length} word{flagged.length !== 1 ? 's' : ''} flagged for review
        </p>
        <p className="text-xs text-gray-400">
          Uncheck any words you want to remove from the games.
        </p>

        {flagged.map((f) => (
          <label
            key={f.word}
            className="flex items-start gap-3 p-3 rounded-xl border border-gray-200 cursor-pointer hover:bg-gray-50"
          >
            <input
              type="checkbox"
              checked={!removedWords.has(f.word)}
              onChange={(e) => onToggleWord(f.word, e.target.checked)}
              className="mt-0.5 accent-green-600"
            />
            <div>
              <span className="font-semibold text-gray-800">{f.word}</span>
              <p className="text-xs text-gray-500 mt-0.5">{f.reason}</p>
            </div>
          </label>
        ))}
      </div>

      <p className="text-xs text-gray-400">
        {finalCount} word{finalCount !== 1 ? 's' : ''} will be used for the games.
      </p>

      <button
        onClick={onContinue}
        className="w-full bg-green-600 hover:bg-green-700 text-white font-semibold py-4 rounded-xl transition-colors text-lg"
      >
        Continue →
      </button>
    </div>
  );
}