export const FREE_GAME_LIMIT = 10
export const PREMIUM_MONTHLY_LIMIT = 30;

export const DEFAULT_QUESTION_COUNT = 12;
export const MIN_QUESTION_COUNT = 8;
export const MAX_QUESTION_COUNT = 20;

export const MIN_RECOMMENDED_AGE = 6;
export const MAX_RECOMMENDED_AGE = 18;

export const GAME_TYPE_OPTIONS = [
  { value: 'word_scramble', label: '🔤 Word Scramble' },
  { value: 'matching_cards', label: '🃏 Matching Cards' },
  { value: 'quiz', label: '❓ Vocabulary Quiz' },
] as const;

export type BulkGameType = (typeof GAME_TYPE_OPTIONS)[number]['value'];

export const DEFAULT_BULK_GAME_TYPES: BulkGameType[] = ['word_scramble', 'matching_cards', 'quiz'];

export const LANGUAGE_OPTIONS = [
  'Hebrew', 'Arabic', 'Russian', 'French', 'Spanish',
] as const;

export const MAX_LIST_GAME_COUNT = 50;
export const MAX_WORDS_PER_BULK_REQUEST = 500;
