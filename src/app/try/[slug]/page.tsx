import { notFound } from 'next/navigation'
import FillBlankGame from '@/components/FillBlankGame'
import MatchingCardsGame from '@/components/MatchingCardsGame'
import QuizGame from '@/components/QuizGame'
import WordScrambleGame from '@/components/WordScrambleGame'
import { sampleGames, type SampleGameSlug } from '@/lib/sample-games'
import { getAppLocale } from '@/lib/site-language'

export default async function SampleGamePage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>
  searchParams: Promise<{ lang?: string }>
}) {
  const { slug } = await params
  const locale = getAppLocale((await searchParams).lang)

  if (!(slug in sampleGames)) notFound()

  const game = sampleGames[slug as SampleGameSlug]
  const sharedProps = {
    instructions: game.instructions,
    wrongMessage: game.wrongMessage,
    finishedMessage: game.finishedMessage,
    title: game.title,
    locale,
    parentHandoffPath: `/next-game?source=sample&lang=${locale}`,
  }

  if (game.gameType === 'matching_cards') {
    return <DemoGameFrame><MatchingCardsGame payload={game.payload} {...sharedProps} /></DemoGameFrame>
  }

  if (game.gameType === 'quiz') {
    return <DemoGameFrame><QuizGame payload={game.payload} {...sharedProps} /></DemoGameFrame>
  }

  if (game.gameType === 'fill_blank') {
    return <DemoGameFrame><FillBlankGame payload={game.payload} {...sharedProps} /></DemoGameFrame>
  }

  return <DemoGameFrame><WordScrambleGame payload={game.payload} {...sharedProps} /></DemoGameFrame>
}

function DemoGameFrame({ children }: { children: React.ReactNode }) {
  // The root body is a flex column, so this full-width block prevents demo game screens with auto margins from shrinking to their changing contents.
  return (
    <main className="w-full">{children}</main>
  )
}
