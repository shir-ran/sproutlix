import { createClient } from '@/lib/supabase/server'
import { generateWordScramble, generateMatchingCards, generateVocabularyQuiz, generateGrammarQuiz, generateFillBlank } from '@/lib/gemini'
import { NextResponse } from 'next/server'
import { FREE_GAME_LIMIT, PREMIUM_MONTHLY_LIMIT } from '@/lib/constants'

export async function POST(request: Request) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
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

    const {
      title,
      wordList,
      translationLanguage,
      instructions,
      wrongMessage,
      finishedMessage,
      gameType,
      quizMode,
      sampleQA,
      questionCount,
      sentences,
    } = await request.json()

    if (!title) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    let payload

    if (gameType === 'matching_cards') {
      payload = await generateMatchingCards(wordList, translationLanguage)
    } else if (gameType === 'quiz' && quizMode === 'grammar') {
      payload = await generateGrammarQuiz(title, sampleQA, questionCount, translationLanguage)
    } else if (gameType === 'quiz' && quizMode === 'vocabulary') {
      payload = await generateVocabularyQuiz(title, wordList, translationLanguage)
    } else if (gameType === 'fill_blank') {
      payload = await generateFillBlank(title, sentences, translationLanguage)
    } else {
      payload = await generateWordScramble(wordList, translationLanguage)
    }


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