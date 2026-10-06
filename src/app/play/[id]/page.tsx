import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import WordScrambleGame from '@/components/WordScrambleGame'
import MatchingCardsGame from '@/components/MatchingCardsGame'
import QuizGame from '@/components/QuizGame'
import FillBlankGame from '@/components/FillBlankGame'
import PlayCounter from '@/components/PlayCounter'
import { getAppLocale } from '@/lib/site-language'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  robots: { index: false, follow: false },
}

interface PlayPageProps {
  params: Promise<{ id: string }>
  searchParams: Promise<{ lang?: string }>
}

export default async function PlayPage({ params, searchParams }: PlayPageProps) {
  const { id } = await params
  const locale = getAppLocale((await searchParams).lang)
  const supabase = await createClient()

  const { data: game, error } = await supabase
    .from('games')
    .select('*')
    .eq('id', id)
    .single()

  if (error || !game) {
    notFound()
  }

  const sharedProps = {
    gameId: id,
    locale,
    parentHandoffPath: `/next-game?from=${id}&lang=${locale}`,
  }

  return (
      <main>
        <PlayCounter gameId={id} />
        {game.game_type === 'matching_cards' ? (
          <MatchingCardsGame
            payload={game.payload}
            instructions={game.instructions}
            finishedMessage={game.finished_message}
            wrongMessage={game.wrong_message}
            title={game.title}
            {...sharedProps}
          />
        ) : game.game_type === 'quiz' ? (
          <QuizGame
            payload={game.payload}
            instructions={game.instructions}
            wrongMessage={game.wrong_message}
            finishedMessage={game.finished_message}
            title={game.title}
            {...sharedProps}
          />
        ) : game.game_type === 'fill_blank' ? (
          <FillBlankGame
            payload={game.payload}
            instructions={game.instructions}
            wrongMessage={game.wrong_message}
            finishedMessage={game.finished_message}
            title={game.title}
            {...sharedProps}
          />
        ) : (
          <WordScrambleGame
            payload={game.payload}
            instructions={game.instructions}
            wrongMessage={game.wrong_message}
            finishedMessage={game.finished_message}
            title={game.title}
            {...sharedProps}
          />
      )}
    </main>
  )
}
