import { notFound } from 'next/navigation'
import FillBlankGame from '@/components/FillBlankGame'
import MatchingCardsGame from '@/components/MatchingCardsGame'
import QuizGame from '@/components/QuizGame'
import WordScrambleGame from '@/components/WordScrambleGame'
import { sampleGames, type SampleGameSlug } from '@/lib/sample-games'

export default async function SampleGamePage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params

  if (!(slug in sampleGames)) notFound()

  const game = sampleGames[slug as SampleGameSlug]
  const sharedProps = {
    instructions: game.instructions,
    wrongMessage: game.wrongMessage,
    finishedMessage: game.finishedMessage,
    title: game.title,
    showCreatorCta: true,
  }

  if (game.gameType === 'matching_cards') {
    return <MatchingCardsGame payload={game.payload} {...sharedProps} />
  }

  if (game.gameType === 'quiz') {
    return <QuizGame payload={game.payload} {...sharedProps} />
  }

  if (game.gameType === 'fill_blank') {
    return <FillBlankGame payload={game.payload} {...sharedProps} />
  }

  return <WordScrambleGame payload={game.payload} {...sharedProps} />
}
