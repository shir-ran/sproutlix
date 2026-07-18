import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import WordScrambleGame from '@/components/WordScrambleGame'
import MatchingCardsGame from '@/components/MatchingCardsGame'
import QuizGame from '@/components/QuizGame'
import FillBlankGame from '@/components/FillBlankGame'

interface PlayPageProps {
  params: Promise<{ id: string }>
}

export default async function PlayPage({ params }: PlayPageProps) {
  const { id } = await params
  const supabase = await createClient()

  const { data: game, error } = await supabase
    .from('games')
    .select('*')
    .eq('id', id)
    .single()

  if (error || !game) {
    notFound()
  }

  return (
    <main className="min-h-screen bg-gradient-to-b from-green-50 to-white">
      <div className="max-w-2xl mx-auto px-4 py-8">

        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-green-600">🌱 Sproutlix</h1>
          <h2 className="text-xl font-semibold text-gray-700 mt-2">{game.title}</h2>
        </div>

        {/* Render correct game component */}
        {game.game_type === 'matching_cards' ? (
          <MatchingCardsGame
            payload={game.payload}
            instructions={game.instructions}
            finishedMessage={game.finished_message}
            wrongMessage={game.wrong_message}
          />
        ) : game.game_type === 'quiz' ? (
          <QuizGame
            payload={game.payload}
            instructions={game.instructions}
            wrongMessage={game.wrong_message}
            finishedMessage={game.finished_message}
          />
        ): game.game_type === 'fill_blank' ? (
          <FillBlankGame
            payload={game.payload}
            instructions={game.instructions}
            wrongMessage={game.wrong_message}
            finishedMessage={game.finished_message}
          />
        ) : (
          <WordScrambleGame
            payload={game.payload}
            instructions={game.instructions}
            wrongMessage={game.wrong_message}
            finishedMessage={game.finished_message}
          />
        )  }
      </div>
    </main>
  )
}