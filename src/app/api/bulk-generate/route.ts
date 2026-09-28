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
  FREE_GAME_LIMIT,
  MAX_LIST_GAME_COUNT,
  MAX_QUESTION_COUNT,
  MAX_WORDS_PER_BULK_REQUEST,
  MIN_QUESTION_COUNT,
  type BulkGameType,
} from '@/lib/constants';
import { checkRateLimit } from '@/lib/rate-limit';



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
    wordsPerGame,    // number — e.g. 10
    listGameCount,
    titlePrefix,     // string — e.g. "Animals Unit"
    translationLanguage, // string
  } = body;

  if (!Array.isArray(words) || words.length === 0 || words.length > MAX_WORDS_PER_BULK_REQUEST || !words.every((word) => typeof word === 'string' && word.trim() && word.length <= 100) || !Array.isArray(requestedGameTypes) || requestedGameTypes.length === 0 || !requestedGameTypes.every((type) => DEFAULT_BULK_GAME_TYPES.includes(type as BulkGameType)) || !Number.isInteger(wordsPerGame) || wordsPerGame < MIN_QUESTION_COUNT || wordsPerGame > MAX_QUESTION_COUNT || !Number.isInteger(listGameCount) || listGameCount < 1 || listGameCount > MAX_LIST_GAME_COUNT || typeof titlePrefix !== 'string' || !titlePrefix.trim() || titlePrefix.length > 200 || !TRANSLATION_LANGUAGES.includes(translationLanguage)) {
    return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
  }
  const gameTypes = [...new Set(requestedGameTypes)] as BulkGameType[];
  const requiredListGameCount = words.length > DEFAULT_QUESTION_COUNT
    ? Math.max(2, Math.ceil(words.length / wordsPerGame))
    : 1;
  if (listGameCount < requiredListGameCount || (words.length <= DEFAULT_QUESTION_COUNT && listGameCount !== 1) || listGameCount > words.length) {
    return NextResponse.json({ error: 'Invalid number of games for this word list' }, { status: 400 });
  }

  // 2. Read current freemium count
  const { data: profile } = await supabase
    .from('profiles')
    .select('games_created_total, plan')
    .eq('id', user.id)
    .single();

  const currentCount = profile?.games_created_total ?? 0;
  const plan = profile?.plan ?? 'free';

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

  // 4. Freemium gate — check upfront before generating anything
  if (plan === 'free' && currentCount + totalGames > FREE_GAME_LIMIT) {
    const remaining = Math.max(0, FREE_GAME_LIMIT - currentCount);
    return NextResponse.json(
      {
        error: 'free_limit_reached',
        limit: FREE_GAME_LIMIT,
        count: currentCount,
        remaining,
        needed: totalGames,
      },
      { status: 403 }
    );
  }

  // 5. Generate all games sequentially
  // We stream progress via a simple array of results returned at the end.
  // (True streaming would require SSE — keeping it simple for now)
  const createdGames: { id: string; title: string; gameType: string }[] = [];
  const failures: { title: string; gameType: string; error: string }[] = [];
  let newCount = currentCount;

  for (let gi = 0; gi < groups.length; gi++) {
    const wordGroup = groups[gi];
    const groupNumber = gi + 1;

    for (const gameType of gameTypes) {
      // Generate payload
      let payload: Record<string, unknown> | undefined;
      try {
        for (let attempt = 1; attempt <= 2; attempt++) {
          const candidate = gameType === 'word_scramble'
            ? await generateWordScramble(wordGroup.join('\n'), translationLanguage, wordsPerGame)
            : gameType === 'matching_cards'
              ? await generateMatchingCards(wordGroup.join('\n'), translationLanguage, wordsPerGame)
              : await generateVocabularyQuiz(titlePrefix, wordGroup.join('\n'), translationLanguage, wordsPerGame);
          const validation = validateGamePayload(
            prepareGamePayload(candidate, gameType),
            gameType,
            gameType === 'quiz' ? 'vocabulary' : undefined,
            wordsPerGame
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
        failures.push({ title: `${titlePrefix} — ${gameType}${groupSuffix}`, gameType, error: error instanceof Error ? error.message : 'Generation failed' });
        continue;
      }

      const gameTypeLabel: Record<BulkGameType, string> = {
        word_scramble: 'Word Scramble',
        matching_cards: 'Matching Cards',
        quiz: 'Vocabulary Quiz',
      };
      const groupSuffix = groups.length > 1 ? ` ${groupNumber}` : '';
      const title = `${titlePrefix} — ${gameTypeLabel[gameType]}${groupSuffix}`;

      // Insert into DB
      const { data: game, error: insertError } = await supabase
        .from('games')
        .insert({
          user_id: user.id,
          title,
          subject: titlePrefix,
          translation_language: translationLanguage,
          game_type: gameType,
          payload,
          is_public: false,
        })
        .select('id')
        .single();

      if (insertError || !game) {
        failures.push({ title, gameType, error: insertError?.message || 'Database insert failed' });
        continue;
      }

      createdGames.push({ id: game.id, title, gameType });
      newCount += 1;
    }
  }

  // 6. Update freemium counter once at the end
  await supabase
    .from('profiles')
    .upsert(
      { id: user.id, games_created_total: newCount },
      { onConflict: 'id' }
    );

  return NextResponse.json({ games: createdGames, failures });
}
