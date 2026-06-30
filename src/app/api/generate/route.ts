import { createClient } from '@/lib/supabase/server'
import { generateWordScramble, generateMatchingCards, generateVocabularyQuiz, generateGrammarQuiz } from '@/lib/gemini'
import { NextResponse } from 'next/server'

export async function POST(request: Request) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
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

    console.log('Generated payload:', JSON.stringify(payload, null, 2))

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

    return NextResponse.json({ gameId: game.id })

  } catch (error) {
    console.error('Generate error:', error)
    return NextResponse.json({ error: 'Failed to generate game' }, { status: 500 })
  }
}