import { createClient } from '@/lib/supabase/server'
import { generateWordScramble, generateMatchingCards, generateVocabularyQuiz, generateGrammarQuiz } from '@/lib/gemini'
import { NextResponse } from 'next/server'
import { FREE_GAME_LIMIT } from '@/lib/constants'

export async function POST(request: Request) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // ── Freemium gate check ───────────────────────────────────────
    // Before doing anything expensive (calling Gemini), we count
    // how many games this user already has in the database.
    // Supabase's .count() is a lightweight query — it only returns
    // a number, not the actual game data, so it's very fast.
    const { count, error: countError } = await supabase
      .from('games')
      .select('*', { count: 'exact', head: true })
      // head: true means "don't return rows, just the count"
      .eq('user_id', user.id)

    if (countError) {
      console.error('Count error:', countError)
      return NextResponse.json({ error: 'Failed to check game limit' }, { status: 500 })
    }

    // If the user has reached or exceeded the limit, block the request
    if ((count ?? 0) >= FREE_GAME_LIMIT) {
      return NextResponse.json(
        {
          error: 'free_limit_reached',
          // We send the limit and current count so the frontend
          // can show a specific, helpful message to the user
          limit: FREE_GAME_LIMIT,
          count: count,
        },
        { status: 403 }
        // 403 = Forbidden (as opposed to 401 = Unauthorized)
        // The user IS authenticated, they just don't have permission
        // to do this particular action under the free plan
      )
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

    return NextResponse.json({
      gameId: game.id,
      // Return remaining games so the frontend can update the counter
      remaining: FREE_GAME_LIMIT - ((count ?? 0) + 1),
    })

  } catch (error) {
    console.error('Generate error:', error)
    return NextResponse.json({ error: 'Failed to generate game' }, { status: 500 })
  }
}