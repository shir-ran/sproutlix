import { createClient } from '@/lib/supabase/server'
import { generateWordScramble, generateMatchingCards, generateVocabularyQuiz, generateGrammarQuiz, generateFillBlank } from '@/lib/gemini'
import { NextResponse } from 'next/server'
import { INITIAL_GAME_QUOTA } from '@/lib/constants'
import { type GenerateGameInput, prepareGamePayload, validateGamePayload, validateGenerateInput } from '@/lib/game-validation'
import { checkRateLimit } from '@/lib/rate-limit'

async function generateValidatedGame(input: GenerateGameInput) {
  let lastError = 'The model returned an invalid game';
  for (let attempt = 1; attempt <= 2; attempt++) {
    const payload = input.gameType === 'matching_cards'
      ? await generateMatchingCards(input.wordList, input.learningLanguage, input.translationLanguage, input.questionCount)
      : input.gameType === 'quiz' && input.quizMode === 'grammar'
        ? await generateGrammarQuiz(input.title, input.sampleQA, input.questionCount, input.learningLanguage, input.translationLanguage)
        : input.gameType === 'quiz'
          ? await generateVocabularyQuiz(input.title, input.wordList, input.learningLanguage, input.translationLanguage, input.questionCount)
          : input.gameType === 'fill_blank'
            ? await generateFillBlank(input.title, input.sentences, input.learningLanguage, input.translationLanguage, input.questionCount)
            : await generateWordScramble(input.wordList, input.learningLanguage, input.translationLanguage, input.questionCount);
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
      .select('game_credits_remaining')
      .eq('id', user.id)
      .single();

    const availableCredits = profile?.game_credits_remaining ?? INITIAL_GAME_QUOTA;
    if (availableCredits <= 0) {
      return NextResponse.json(
        { error: 'insufficient_game_credits', limit: INITIAL_GAME_QUOTA, remaining: 0 },
        { status: 403 }
      );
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
    const { title, learningLanguage, translationLanguage, instructions, wrongMessage, finishedMessage, gameType } = inputResult.data
    const payload = await generateValidatedGame(inputResult.data)


    const { data: created, error: createError } = await supabase.rpc('create_game_with_credit', {
      p_title: title,
      p_subject: payload.subject,
      p_translation_language: translationLanguage,
      p_learning_language: learningLanguage,
      p_game_type: gameType || 'word_scramble',
      p_payload: payload,
      p_instructions: instructions,
      p_wrong_message: wrongMessage,
      p_finished_message: finishedMessage,
      p_is_public: false,
    })

    if (createError) {
      if (createError.message.includes('insufficient_game_credits')) {
        return NextResponse.json(
          { error: 'insufficient_game_credits', limit: INITIAL_GAME_QUOTA, remaining: 0 },
          { status: 403 }
        )
      }
      throw new Error(`Database error: ${createError.message}`)
    }

    const result = created as { game_id: string; remaining_credits: number } | null
    if (!result?.game_id) throw new Error('Database did not return the created game')

    return NextResponse.json({
      gameId: result.game_id,
      remaining: result.remaining_credits,
    })

  } catch (error) {
    console.error('Generate error:', error)
    return NextResponse.json({ error: 'Failed to generate game' }, { status: 500 })
  }
}
