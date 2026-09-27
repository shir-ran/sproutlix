import { createClient } from '@/lib/supabase/server'
import { generateWordScramble, generateMatchingCards, generateVocabularyQuiz, generateGrammarQuiz, generateFillBlank } from '@/lib/gemini'
import { NextResponse } from 'next/server'
import { FREE_GAME_LIMIT, PREMIUM_MONTHLY_LIMIT } from '@/lib/constants'
import { type GenerateGameInput, prepareGamePayload, validateGamePayload, validateGenerateInput } from '@/lib/game-validation'
import { checkRateLimit } from '@/lib/rate-limit'

async function generateValidatedGame(input: GenerateGameInput) {
  let lastError = 'The model returned an invalid game';
  for (let attempt = 1; attempt <= 2; attempt++) {
    const payload = input.gameType === 'matching_cards'
      ? await generateMatchingCards(input.wordList, input.translationLanguage, input.questionCount)
      : input.gameType === 'quiz' && input.quizMode === 'grammar'
        ? await generateGrammarQuiz(input.title, input.sampleQA, input.questionCount, input.translationLanguage)
        : input.gameType === 'quiz'
          ? await generateVocabularyQuiz(input.title, input.wordList, input.translationLanguage, input.questionCount)
          : input.gameType === 'fill_blank'
            ? await generateFillBlank(input.title, input.sentences, input.translationLanguage, input.questionCount)
            : await generateWordScramble(input.wordList, input.translationLanguage, input.questionCount);
    const validation = validateGamePayload(prepareGamePayload(payload, input.gameType), input.gameType, input.quizMode, input.questionCount);
    if (validation.success) return validation.data;
    lastError = validation.error;
    console.warn(JSON.stringify({ event: 'invalid_game_payload', attempt, gameType: input.gameType, error: validation.error }));
  }
  throw new Error(lastError);
}

export async function POST(request: Request) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
    const rateLimit = checkRateLimit(`generate:${user.id}`, 10, 60_000)
    if (!rateLimit.allowed) {
      return NextResponse.json(
        { error: 'rate_limited', retryAfterSeconds: rateLimit.retryAfterSeconds },
        { status: 429, headers: { 'Retry-After': String(rateLimit.retryAfterSeconds) } }
      )
    }

    const { data: profile } = await supabase
      .from('profiles')
      .select('plan, games_created_total, games_created_this_month, monthly_reset_at')
      .eq('id', user.id)
      .single();

    const plan = profile?.plan ?? 'free';
    

    if (plan === 'free') {
      const total = profile?.games_created_total ?? 0;
      if (total >= FREE_GAME_LIMIT) {
        return NextResponse.json(
          { error: 'free_limit_reached', limit: FREE_GAME_LIMIT, count: total },
          { status: 403 }
        );
      }
    } else if (plan === 'premium') {
      // Check if monthly window has expired → reset counter
      const needsReset =
        !profile?.monthly_reset_at || new Date() > new Date(profile.monthly_reset_at);

      if (needsReset) {
        // Reset will be applied in the upsert after game creation
      } else {
        const monthCount = profile?.games_created_this_month ?? 0;
        if (monthCount >= PREMIUM_MONTHLY_LIMIT) {
          return NextResponse.json(
            { error: 'premium_limit_reached', limit: PREMIUM_MONTHLY_LIMIT, count: monthCount },
            { status: 403 }
          );
        }
      }
    }

    const body = await request.json();
    // console.info(JSON.stringify({
    //   event: 'generate_request',
    //   gameType: body?.gameType,
    //   hasWordList: Boolean(body?.wordList),
    //   sentenceCount: Array.isArray(body?.sentences) ? body.sentences.length : 0,
    // }));

    const inputResult = validateGenerateInput(body)
    if (!inputResult.success) return NextResponse.json({ error: inputResult.error }, { status: 400 })
    const { title, translationLanguage, instructions, wrongMessage, finishedMessage, gameType } = inputResult.data
    const payload = await generateValidatedGame(inputResult.data)


    const { data: game, error } = await supabase
      .from('games')
      .insert({
        user_id: user.id,
        title,
        subject: payload.subject,
        translation_language: translationLanguage,
        game_type: gameType || 'word_scramble',
        payload,
        instructions: instructions || null,
        wrong_message: wrongMessage || null,
        finished_message: finishedMessage || null,
      })
      .select()
      .single()

    if (error) throw new Error(`Database error: ${error.message}`)

    const nextTotal = (profile?.games_created_total ?? 0) + 1;
    const needsReset =
      plan === 'premium' &&
      (!profile?.monthly_reset_at || new Date() > new Date(profile.monthly_reset_at));

    const nextMonthCount = needsReset
      ? 1
      : (profile?.games_created_this_month ?? 0) + 1;

    const nextResetAt = needsReset || !profile?.monthly_reset_at
      ? new Date(new Date().setMonth(new Date().getMonth() + 1)).toISOString()
      : profile.monthly_reset_at;

    await supabase.from('profiles').upsert(
      {
        id: user.id,
        plan,
        games_created_total: nextTotal,
        games_created_this_month: nextMonthCount,
        monthly_reset_at: plan === 'premium' ? nextResetAt : null,
      },
      { onConflict: 'id' }
    );

    const remaining = plan === 'premium'
      ? PREMIUM_MONTHLY_LIMIT - nextMonthCount
      : FREE_GAME_LIMIT - nextTotal

    return NextResponse.json({
      gameId: game.id,
      // Return remaining games so the frontend can update the counter
      remaining,
    })

  } catch (error) {
    console.error('Generate error:', error)
    return NextResponse.json({ error: 'Failed to generate game' }, { status: 500 })
  }
}
