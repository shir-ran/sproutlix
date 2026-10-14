import { DEFAULT_QUESTION_COUNT, MAX_QUESTION_COUNT, MIN_QUESTION_COUNT } from '@/lib/constants';
import { scrambleLetters } from '@/lib/game-randomization';
import { DEFAULT_LEARNING_LANGUAGE, isLearningLanguage, type LearningLanguage } from '@/lib/learning-languages';

export const GAME_TYPES = ['word_scramble', 'matching_cards', 'quiz', 'fill_blank'] as const;
export const TRANSLATION_LANGUAGES = ['Hebrew', 'Arabic', 'Russian', 'French', 'Spanish'] as const;

export type GameType = (typeof GAME_TYPES)[number];

type ValidationSuccess<T> = { success: true; data: T };
type ValidationFailure = { success: false; error: string };
export type ValidationResult<T> = ValidationSuccess<T> | ValidationFailure;

export type GenerateGameInput = {
  title: string;
  wordList: string;
  learningLanguage: LearningLanguage;
  translationLanguage: (typeof TRANSLATION_LANGUAGES)[number];
  instructions: string;
  wrongMessage: string;
  finishedMessage: string;
  gameType: GameType;
  quizMode: 'vocabulary' | 'grammar';
  sampleQA: string;
  questionCount: number;
  sentences: { sentence: string; correct_answer: string }[];
};

const MAX_TEXT_LENGTH = 8_000;
const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);
const isNonEmptyString = (value: unknown): value is string =>
  typeof value === 'string' && value.trim().length > 0;
const hasOnlyStrings = (value: unknown): value is string[] =>
  Array.isArray(value) && value.every((item) => isNonEmptyString(item));
const normalizeBlank = (sentence: string) => sentence.replace(/_+/g, '___');

/** Fill mechanical fields in code so the model only supplies educational content. */
export function prepareGamePayload(payload: unknown, gameType: GameType): unknown {
  if (!isRecord(payload) || !Array.isArray(payload.items)) return payload;
  return {
    ...payload,
    items: payload.items.map((item, index) => {
      if (!isRecord(item)) return item;
      const withId = { ...item, id: index + 1 };
      return gameType === 'word_scramble' && isNonEmptyString(item.correct_answer)
        ? { ...withId, scrambled_letters: scrambleLetters(item.correct_answer) }
        : withId;
    }),
  };
}

function text(value: unknown, field: string, required = false): ValidationResult<string> {
  if (value === undefined || value === null) {
    return required ? { success: false, error: `${field} is required` } : { success: true, data: '' };
  }
  if (typeof value !== 'string' || value.length > MAX_TEXT_LENGTH) {
    return { success: false, error: `${field} must be text shorter than ${MAX_TEXT_LENGTH} characters` };
  }
  if (required && !value.trim()) return { success: false, error: `${field} is required` };
  return { success: true, data: value.trim() };
}

export function validateGenerateInput(body: unknown): ValidationResult<GenerateGameInput> {
  if (!isRecord(body)) return { success: false, error: 'Request body must be an object' };
  const title = text(body.title, 'title', true);
  const wordList = text(body.wordList, 'wordList');
  const instructions = text(body.instructions, 'instructions');
  const wrongMessage = text(body.wrongMessage, 'wrongMessage');
  const finishedMessage = text(body.finishedMessage, 'finishedMessage');
  if (!title.success) return title;
  if (!wordList.success) return wordList;
  if (!instructions.success) return instructions;
  if (!wrongMessage.success) return wrongMessage;
  if (!finishedMessage.success) return finishedMessage;
  if (!GAME_TYPES.includes(body.gameType as GameType)) return { success: false, error: 'Invalid game type' };
  const learningLanguage = body.learningLanguage ?? DEFAULT_LEARNING_LANGUAGE;
  if (!isLearningLanguage(learningLanguage)) return { success: false, error: 'Invalid learning language' };
  if (!TRANSLATION_LANGUAGES.includes(body.translationLanguage as GenerateGameInput['translationLanguage'])) return { success: false, error: 'Invalid translation language' };
  if (learningLanguage === body.translationLanguage) return { success: false, error: 'Learning and translation languages must be different' };
  const quizMode = body.quizMode === 'grammar' ? 'grammar' : body.quizMode === 'vocabulary' || body.quizMode === undefined ? 'vocabulary' : null;
  if (!quizMode) return { success: false, error: 'Invalid quiz mode' };
  const questionCount = typeof body.questionCount === 'number' ? body.questionCount : DEFAULT_QUESTION_COUNT;
  if (!Number.isInteger(questionCount) || questionCount < MIN_QUESTION_COUNT || questionCount > MAX_QUESTION_COUNT) return { success: false, error: `questionCount must be between ${MIN_QUESTION_COUNT} and ${MAX_QUESTION_COUNT}` };
  const sampleQA = text(body.sampleQA, 'sampleQA');
  if (!sampleQA.success) return sampleQA;
  const sentences = body.sentences === undefined ? [] : body.sentences;
  if (!Array.isArray(sentences) || !sentences.every((item) => isRecord(item) && isNonEmptyString(item.sentence) && isNonEmptyString(item.correct_answer) && item.sentence.length <= 500 && item.correct_answer.length <= 100)) {
    return { success: false, error: 'Invalid fill-in-the-blank sentences' };
  }
  const gameType = body.gameType as GameType;
  if ((gameType === 'word_scramble' || gameType === 'matching_cards' || (gameType === 'quiz' && quizMode === 'vocabulary')) && !wordList.data) {
    console.log('Game validation:', { gameType, wordList, quizMode });
    return { success: false, error: 'wordList is required for this game type' };
  }
  if (gameType === 'quiz' && quizMode === 'grammar' && !sampleQA.data) {
    console.log('Game validation:', { gameType, sampleQA, quizMode });
    return { success: false, error: 'sampleQA is required for grammar quizzes' };
  }
  if (gameType === 'fill_blank' && (sentences.length < 3 || !sentences.every((item) => /_+/.test((item as { sentence: string }).sentence)))) {
    console.log('Game validation:', { gameType, sentences });
    return { success: false, error: 'Provide at least three sentences, each with one blank (___)' };
  }

  return { success: true, data: { title: title.data, wordList: wordList.data, learningLanguage, translationLanguage: body.translationLanguage as GenerateGameInput['translationLanguage'], instructions: instructions.data, wrongMessage: wrongMessage.data, finishedMessage: finishedMessage.data, gameType, quizMode, sampleQA: sampleQA.data, questionCount, sentences: (sentences as GenerateGameInput['sentences']).map((sentence) => ({ ...sentence, sentence: normalizeBlank(sentence.sentence) })) } };
}

export function validateGamePayload(payload: unknown, expectedType: GameType, quizMode?: 'vocabulary' | 'grammar', expectedItemCount?: number): ValidationResult<Record<string, unknown>> {
  if (!isRecord(payload) || payload.game_type !== expectedType || !isNonEmptyString(payload.subject) || !Array.isArray(payload.items) || payload.items.length < 1 || payload.items.length > 50) return { success: false, error: 'Model returned an incomplete game payload' };
  if (expectedItemCount && payload.items.length !== expectedItemCount) return { success: false, error: `Game must contain exactly ${expectedItemCount} items` };
  const idsAreSequential = payload.items.every((item, index) => isRecord(item) && item.id === index + 1);
  if (!idsAreSequential) return { success: false, error: 'Game item IDs must be sequential' };
  const itemKeys = payload.items.map((item) => {
    if (!isRecord(item)) return '';
    if (expectedType === 'word_scramble') return typeof item.correct_answer === 'string' ? item.correct_answer.trim().toLocaleLowerCase() : '';
    if (expectedType === 'matching_cards') return typeof item.english === 'string' ? item.english.trim().toLocaleLowerCase() : '';
    return typeof (expectedType === 'fill_blank' ? item.sentence : item.question) === 'string'
      ? String(expectedType === 'fill_blank' ? item.sentence : item.question).trim().toLocaleLowerCase()
      : '';
  });
  if (itemKeys.some((key) => !key) || new Set(itemKeys).size !== itemKeys.length) return { success: false, error: 'Game items must be unique' };
  for (const item of payload.items) {
    if (!isRecord(item)) return { success: false, error: 'Invalid game item' };
    if (expectedType === 'word_scramble') {
      if (!isNonEmptyString(item.correct_answer) || !hasOnlyStrings(item.scrambled_letters) || !isNonEmptyString(item.clue)) return { success: false, error: 'Invalid word scramble item' };
      const answer = item.correct_answer.toLocaleLowerCase().replace(/\s/g, '');
      const scrambled = item.scrambled_letters.join('').toLocaleLowerCase().replace(/\s/g, '');
      if (answer.split('').sort().join('') !== scrambled.split('').sort().join('') || answer === scrambled) return { success: false, error: 'A word scramble has invalid letters' };
    } else if (expectedType === 'matching_cards') {
      if (!isNonEmptyString(item.english) || !isNonEmptyString(item.translation)) return { success: false, error: 'Invalid matching-card item' };
    } else {
      const promptText = expectedType === 'fill_blank' ? item.sentence : item.question;
      if (!isNonEmptyString(promptText) || !isNonEmptyString(item.correct_answer) || !hasOnlyStrings(item.wrong_answers) || item.wrong_answers.length !== 3) return { success: false, error: 'Invalid quiz item' };
      const answers = [item.correct_answer, ...item.wrong_answers].map((answer) => answer.trim().toLocaleLowerCase());
      if (new Set(answers).size !== answers.length) return { success: false, error: 'Quiz answers must be unique' };
      if (expectedType === 'fill_blank') {
        const sentence = item.sentence;
        if (!isNonEmptyString(sentence) || !sentence.includes('___') || !isNonEmptyString(item.explanation)) return { success: false, error: 'Invalid fill-in-the-blank item' };
      }
      if (expectedType === 'quiz' && quizMode === 'grammar') {
        if (!isNonEmptyString(item.explanation)) return { success: false, error: 'Grammar explanations are required' };
        if (/_+|…{2,}|\bblank\b/i.test(promptText)) 
        {
          console.error('Grammar quiz validation failed: prompt contains blanks', { promptText, item });
          return { success: false, error: 'Grammar quiz questions must be direct multiple-choice questions without blanks' };
        }
      }
    }
  }
  return { success: true, data: payload };
}

export function validateWordGroups(groups: unknown, words: string[]): ValidationResult<string[][]> {
  if (!Array.isArray(groups) || !groups.every((group) => hasOnlyStrings(group))) return { success: false, error: 'Model returned invalid word groups' };
  const expected = words.map((word) => word.trim().toLocaleLowerCase()).sort();
  const actual = groups.flat().map((word) => word.trim().toLocaleLowerCase()).sort();
  if (expected.length !== actual.length || expected.some((word, index) => word !== actual[index])) return { success: false, error: 'Word groups must include every submitted word exactly once' };
  return { success: true, data: groups };
}
