import { DEFAULT_BULK_GAME_TYPES, type BulkGameType } from '@/lib/constants'
import { shuffle } from '@/lib/game-randomization'

type WordPair = { word: string; translation: string }

function asRecord(value: unknown): Record<string, unknown> | undefined {
  return value && typeof value === 'object' && !Array.isArray(value)
    ? value as Record<string, unknown>
    : undefined
}

export function getVocabularyPairs(type: string, payload: unknown): WordPair[] {
  const data = asRecord(payload)
  if (!Array.isArray(data?.items)) return []

  const fields = type === 'word_scramble' ? ['correct_answer', 'clue']
    : type === 'matching_cards' ? ['english', 'translation']
      : type === 'quiz' && (data.quiz_mode === 'vocabulary' || data.quiz_mode == null)
        ? ['question', 'correct_answer'] : undefined
  if (!fields) return []

  const pairs: WordPair[] = []
  const words = new Set<string>()
  for (const item of data.items) {
    const record = asRecord(item)
    if (type === 'quiz' && data.quiz_mode == null && record?.explanation) return []
    const word = record?.[fields[0]]
    const translation = record?.[fields[1]]
    if (typeof word !== 'string' || !word.trim() || typeof translation !== 'string' || !translation.trim()) return []
    const key = word.trim().toLocaleLowerCase()
    if (words.has(key)) return []
    words.add(key)
    pairs.push({ word: word.trim(), translation: translation.trim() })
  }
  return pairs
}

function getScrambleSwap(letters: string[]): [number, number] {
  const first = letters.findIndex(letter => !/\s/.test(letter))
  const second = letters.findIndex(letter => !/\s/.test(letter) && letter.toLocaleLowerCase() !== letters[first]?.toLocaleLowerCase())
  return [first, second]
}

export function getCompatibleTemplates(sourceType: string, pairs: WordPair[]): BulkGameType[] {
  if (!pairs.length || pairs.length > 50) return []
  const uniqueTranslations = new Set(pairs.map(pair => pair.translation.toLocaleLowerCase())).size
  return DEFAULT_BULK_GAME_TYPES.filter(type => {
    if (type === sourceType) return false
    if (type === 'quiz') return uniqueTranslations >= 4
    if (type === 'matching_cards') return uniqueTranslations === pairs.length
    return pairs.every(pair => getScrambleSwap(Array.from(pair.word))[1] !== -1)
  })
}

export function buildTemplatePayload(type: BulkGameType, subject: string, pairs: WordPair[]) {
  const translations = new Map(pairs.map(({ translation }) => [translation.toLocaleLowerCase(), translation]))
  const items = pairs.map(({ word, translation }, index) => {
    const id = index + 1
    if (type === 'matching_cards') return { id, english: word, translation }
    if (type === 'quiz') {
      const distractors = [...translations].filter(([key]) => key !== translation.toLocaleLowerCase()).map(([, value]) => value)
      return { id, question: word, correct_answer: translation, wrong_answers: shuffle(distractors).slice(0, 3), explanation: null }
    }

    const letters = Array.from(word)
    const [first, second] = getScrambleSwap(letters)
    if (second !== -1) [letters[first], letters[second]] = [letters[second], letters[first]]
    return { id, correct_answer: word, clue: translation, scrambled_letters: letters }
  })

  return { game_type: type, subject, items, ...(type === 'quiz' && { quiz_mode: 'vocabulary' }) }
}
