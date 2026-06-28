import { createClient } from '@/lib/supabase/server'
import { generateWordScramble, generateMatchingCards } from '@/lib/gemini'
import { NextResponse } from 'next/server'

export async function POST(request: Request) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { title, wordList, translationLanguage, instructions, wrongMessage, finishedMessage, gameType } = await request.json()

    if (!title || !wordList) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    // Call the correct AI generator based on game type
    let payload
    if (gameType === 'matching_cards') {
      payload = await generateMatchingCards(wordList, translationLanguage)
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

    return NextResponse.json({ gameId: game.id })

  } catch (error) {
    console.error('Generate error:', error)
    return NextResponse.json({ error: 'Failed to generate game' }, { status: 500 })
  }
}