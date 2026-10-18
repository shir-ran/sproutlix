import { createClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';
import {
  generateWordScramble,
  generateMatchingCards,
  generateVocabularyQuiz,
} from '@/lib/gemini';
import { prepareGamePayload, validateGamePayload, TRANSLATION_LANGUAGES } from '@/lib/game-validation';
import {
  DEFAULT_BULK_GAME_TYPES,
  DEFAULT_QUESTION_COUNT,
  INITIAL_GAME_QUOTA,
  MAX_LIST_GAME_COUNT,
  MAX_QUESTION_COUNT,
  MAX_WORDS_PER_BULK_REQUEST,
  MIN_QUESTION_COUNT,
  type BulkGameType,
} from '@/lib/constants';
import { checkRateLimit } from '@/lib/rate-limit';
import { isLearningLanguage } from '@/lib/learning-languages';

const GEMINI_GENERATION_CONCURRENCY = 3;

type GenerationJob = {
  wordGroup: string[];
  groupNumber: number;
  gameType: BulkGameType;
};

type GenerationResult =
  | { status: 'created'; game: { id: string; title: string; gameType: string } }
  | { status: 'failed'; failure: { title: string; gameType: string; error: string } }
  | { status: 'quota_exhausted'; failure: { title: string; gameType: string; error: string } };

async function mapWithConcurrency<T, R>(
  items: T[],
  concurrency: number,
  mapper: (item: T) => Promise<R>,
  shouldStop: () => boolean = () => false
): Promise<Array<R | undefined>> {
  const results: Array<R | undefined> = new Array(items.length);
  let nextIndex = 0;

  async function worker() {
    while (!shouldStop()) {
      const currentIndex = nextIndex++;
      if (currentIndex >= items.length) return;
      results[currentIndex] = await mapper(items[currentIndex]);
    }
  }

  const workerCount = Math.min(concurrency, items.length);
  await Promise.all(Array.from({ length: workerCount }, () => worker()));
  return results;
}

function splitWordsEvenly(words: string[], groupCount: number): string[][] {
  const baseSize = Math.floor(words.length / groupCount);
  const groupsWithExtraWord = words.length % groupCount;
  let offset = 0;

  return Array.from({ length: groupCount }, (_, index) => {
    const size = baseSize + (index < groupsWithExtraWord ? 1 : 0);
    const group = words.slice(offset, offset + size);
    offset += size;
    return group;
  });
}

export async function POST(request: Request) {
  const supabase = await createClient();

  // 1. Auth check
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const rateLimit = checkRateLimit(`bulk-generate:${user.id}`, 3, 60_000);
  if (!rateLimit.allowed) {
    return NextResponse.json(
      { error: 'rate_limited', retryAfterSeconds: rateLimit.retryAfterSeconds },
      { status: 429, headers: { 'Retry-After': String(rateLimit.retryAfterSeconds) } }
    );
  }

  const body = await request.json();
  const {
    words,           // string[] — final word list after flagged removals
    gameTypes: requestedGameTypes,
    listGameCount,
    titlePrefix,     // string — e.g. "Animals Unit"
    learningLanguage,
    translationLanguage, // string
  } = body;

  if (!Array.isArray(words) || words.length === 0 || words.length > MAX_WORDS_PER_BULK_REQUEST || !words.every((word) => typeof word === 'string' && word.trim() && word.length <= 100) || !Array.isArray(requestedGameTypes) || requestedGameTypes.length === 0 || !requestedGameTypes.every((type) => DEFAULT_BULK_GAME_TYPES.includes(type as BulkGameType)) || !Number.isInteger(listGameCount) || listGameCount < 1 || listGameCount > MAX_LIST_GAME_COUNT || typeof titlePrefix !== 'string' || !titlePrefix.trim() || titlePrefix.length > 200 || !isLearningLanguage(learningLanguage) || !TRANSLATION_LANGUAGES.includes(translationLanguage) || learningLanguage === translationLanguage) {
    return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
  }
  const gameTypes = [...new Set(requestedGameTypes)] as BulkGameType[];
  const requiredListGameCount = words.length > DEFAULT_QUESTION_COUNT
    ? Math.max(2, Math.ceil(words.length / MAX_QUESTION_COUNT))
    : 1;
  if (listGameCount < requiredListGameCount || (words.length <= DEFAULT_QUESTION_COUNT && listGameCount !== 1) || listGameCount > words.length) {
    return NextResponse.json({ error: 'Invalid number of games for this word list' }, { status: 400 });
  }

  // 2. Read the current credit balance. A missing profile receives the
  // initial balance when the first game is atomically persisted.
  const { data: profile } = await supabase
    .from('profiles')
    .select('game_credits_remaining')
    .eq('id', user.id)
    .single();

  const availableCredits = profile?.game_credits_remaining ?? INITIAL_GAME_QUOTA;

  // 3. Split every submitted word across exactly the requested number of
  // groups. Lists of 12 or fewer always remain a single group.
  const cleanWords = (words as string[]).map(word => word.trim());
  let groups: string[][];
  if (listGameCount === 1) {
    groups = [cleanWords];
  } else {
    groups = splitWordsEvenly(cleanWords, listGameCount);
  }
  const totalGames = groups.length * gameTypes.length;

  // 4. Fast preflight to avoid unnecessary AI work. The database function
  // remains the authoritative atomic check in case requests run concurrently.
  if (totalGames > availableCredits) {
    return NextResponse.json(
      {
        error: 'insufficient_game_credits',
        limit: INITIAL_GAME_QUOTA,
        remaining: availableCredits,
        needed: totalGames,
      },
      { status: 403 }
    );
  }

  // 5. Generate a small number of games concurrently. Bounding concurrency
  // avoids turning Gemini's per-request retries into a large traffic spike.
  let quotaExhausted = false;
  const jobs: GenerationJob[] = groups.flatMap((wordGroup, groupIndex) =>
    gameTypes.map(gameType => ({
      wordGroup,
      groupNumber: groupIndex + 1,
      gameType,
    }))
  );

  const results = await mapWithConcurrency(
    jobs,
    GEMINI_GENERATION_CONCURRENCY,
    async ({ wordGroup, groupNumber, gameType }): Promise<GenerationResult> => {
      const itemCount = Math.min(MAX_QUESTION_COUNT, Math.max(MIN_QUESTION_COUNT, wordGroup.length));
      // Generate payload
      let payload: Record<string, unknown> | undefined;
      try {
        for (let attempt = 1; attempt <= 2; attempt++) {
          const candidate = gameType === 'word_scramble'
            ? await generateWordScramble(wordGroup.join('\n'), learningLanguage, translationLanguage, itemCount)
            : gameType === 'matching_cards'
              ? await generateMatchingCards(wordGroup.join('\n'), learningLanguage, translationLanguage, itemCount)
              : await generateVocabularyQuiz(titlePrefix, wordGroup.join('\n'), learningLanguage, translationLanguage, itemCount);
          const validation = validateGamePayload(
            prepareGamePayload(candidate, gameType),
            gameType,
            gameType === 'quiz' ? 'vocabulary' : undefined,
            itemCount
          );
          if (validation.success) {
            payload = validation.data;
            break;
          }
          if (attempt === 2) throw new Error(validation.error);
        }
        if (!payload) throw new Error('The model did not return a valid payload');
      } catch (error) {
        const groupSuffix = groups.length > 1 ? ` ${groupNumber}` : '';
        return {
          status: 'failed',
          failure: {
            title: `${titlePrefix} — ${gameType}${groupSuffix}`,
            gameType,
            error: error instanceof Error ? error.message : 'Generation failed',
          },
        };
      }

      const gameTypeLabel: Record<BulkGameType, string> = {
        word_scramble: 'Word Scramble',
        matching_cards: 'Matching Cards',
        quiz: 'Vocabulary Quiz',
      };
      const groupSuffix = groups.length > 1 ? ` ${groupNumber}` : '';
      const title = `${titlePrefix} — ${gameTypeLabel[gameType]}${groupSuffix}`;

      // Saving and credit deduction are one database transaction. If either
      // operation fails, PostgreSQL rolls both back.
      const { data: created, error: createError } = await supabase.rpc('create_game_with_credit', {
        p_title: title,
        p_subject: titlePrefix,
        p_translation_language: translationLanguage,
        p_learning_language: learningLanguage,
        p_game_type: gameType,
        p_payload: payload,
        p_instructions: '',
        p_wrong_message: '',
        p_finished_message: '',
        p_is_public: false,
      });

      if (createError) {
        if (createError.message.includes('insufficient_game_credits')) {
          console.error('Game quota exhausted during bulk generation', { title, gameType, createError });
          quotaExhausted = true;
          return {
            status: 'quota_exhausted',
            failure: { title, gameType, error: 'Game quota was exhausted by another request' },
          };
        }
        console.error('Database error during bulk generation', { title, gameType, createError });
        return {
          status: 'failed',
          failure: { title, gameType, error: createError.message || 'Database insert failed' },
        };
      }

      const result = created as { game_id: string; remaining_credits: number } | null;
      if (!result?.game_id) {
        console.error('Database did not return the created game', { title, gameType, created });
        return {
          status: 'failed',
          failure: { title, gameType, error: 'Database did not return the created game' },
        };
      }

      return {
        status: 'created',
        game: { id: result.game_id, title, gameType },
      };
    },
    () => quotaExhausted
  );

  const completedResults = results.filter((result): result is GenerationResult => result !== undefined);
  const createdGames = completedResults
    .filter((result): result is Extract<GenerationResult, { status: 'created' }> => result.status === 'created')
    .map(result => result.game);
  const failures = completedResults
    .filter((result): result is Exclude<GenerationResult, { status: 'created' }> => result.status !== 'created')
    .map(result => result.failure);

  return NextResponse.json({ games: createdGames, failures, quotaExhausted });
}
