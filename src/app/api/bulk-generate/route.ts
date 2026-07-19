import { createClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';
import {
  generateWordScramble,
  generateMatchingCards,
} from '@/lib/gemini';
import {groupWords} from '@/lib/bulkgemini';

const FREE_GAME_LIMIT = 10;

export async function POST(request: Request) {
  const supabase = await createClient();

  // 1. Auth check
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = await request.json();
  const {
    words,           // string[] — final word list after flagged removals
    gameTypes,       // string[] — e.g. ['word_scramble', 'matching_cards']
    wordsPerGame,    // number — e.g. 10
    titlePrefix,     // string — e.g. "Animals Unit"
    translationLanguage, // string
  } = body;

  if (!words?.length || !gameTypes?.length || !wordsPerGame || !titlePrefix) {
    return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
  }

  // 2. Read current freemium count
  const { data: profile } = await supabase
    .from('profiles')
    .select('games_created_total, plan')
    .eq('id', user.id)
    .single();

  const currentCount = profile?.games_created_total ?? 0;
  const plan = profile?.plan ?? 'free';

  // 3. Calculate how many games we're about to create
  const { data: groupedRaw } = { data: null }; // placeholder — groups calculated below
  void groupedRaw;

  // Group the words first so we know the exact game count
  const groups = await groupWords(words, wordsPerGame);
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
  let newCount = currentCount;

  for (let gi = 0; gi < groups.length; gi++) {
    const wordGroup = groups[gi];
    const groupNumber = gi + 1;

    for (const gameType of gameTypes) {
      // Generate payload
      let payload;
      try {
        if (gameType === 'word_scramble') {
          payload = await generateWordScramble(wordGroup.toString(), translationLanguage);
        } else if (gameType === 'matching_cards') {
          payload = await generateMatchingCards(wordGroup.toString(), translationLanguage);
        } else {
          continue; // skip unsupported types
        }
      } catch {
        // If one game fails, skip it and continue with the rest
        continue;
      }

      const gameTypeLabel =
        gameType === 'word_scramble' ? 'Word Scramble' : 'Matching Cards';
      const title = `${titlePrefix} — ${gameTypeLabel} ${groupNumber}`;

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

      if (insertError || !game) continue;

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

  return NextResponse.json({ games: createdGames });
}