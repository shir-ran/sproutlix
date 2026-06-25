import { createClient } from '@/lib/supabase/server'
import { generateWordScramble } from '@/lib/gemini'
import { NextResponse } from 'next/server'

export async function POST(request: Request) {
  try {
    // 1. Verify the user is authenticated
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // 2. Parse the request body
    const { title, wordList, translationLanguage, instructions, wrongMessage, finishedMessage } = await request.json()

    if (!title || !wordList) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    // 3. Call Gemini AI — this is the ONE AI call
    const payload = await generateWordScramble(wordList, translationLanguage)

    // 4. Save to Supabase
    const { data: game, error } = await supabase
      .from('games')
      .insert({
        user_id: user.id,
        title,
        subject: payload.subject,
        translation_language: translationLanguage,
        game_type: 'word_scramble',
        payload,
        instructions: instructions || null,
        wrong_message: wrongMessage || null,
        finished_message: finishedMessage || null,
      })
      .select()
      .single()

    if (error) {
      throw new Error(`Database error: ${error.message}`)
    }

    return NextResponse.json({ gameId: game.id })

  } catch (error) {
    console.error('Generate error:', error)
    return NextResponse.json(
      { error: 'Failed to generate game' },
      { status: 500 }
    )
  }
}