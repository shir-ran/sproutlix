import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import WordScrambleGame from '@/components/WordScrambleGame'
import MatchingCardsGame from '@/components/MatchingCardsGame'
import QuizGame from '@/components/QuizGame'
import FillBlankGame from '@/components/FillBlankGame'
import PlayCounter from '@/components/PlayCounter'
import { getAppLocale } from '@/lib/site-language'
import type { Metadata } from 'next'
import { isPracticeSessionManifest, type PracticeNavigation } from '@/lib/practice-sessions'
import { GrowthPlayProvider } from '@/components/GrowthPlay'
import { GROWTH_GAME_TYPES, isGrowthLocale, type GrowthGame } from '@/lib/growth-session'

export const metadata: Metadata = {
  robots: { index: false, follow: false },
}

interface PlayPageProps {
  params: Promise<{ id: string }>
  searchParams: Promise<{ lang?: string; session?: string; growth?: string }>
}

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i

export default async function PlayPage({ params, searchParams }: PlayPageProps) {
  const { id } = await params
  const query = await searchParams
  const growthLocale = isGrowthLocale(query.growth) ? query.growth : undefined
  const locale = getAppLocale(growthLocale ?? query.lang)
  const supabase = await createClient()

  const gameQuery = supabase
    .from('games')
    .select('*')
    .eq('id', id)
  const { data: game, error } = await (growthLocale ? gameQuery.eq('is_public', true).in('game_type', GROWTH_GAME_TYPES) : gameQuery).single()

  if (error || !game) {
    notFound()
  }

  let practiceNavigation: PracticeNavigation | undefined
  if (!growthLocale && query.session && UUID_PATTERN.test(query.session)) {
    const { data: session } = await supabase.rpc('get_practice_session', { p_session_id: query.session })
    if (isPracticeSessionManifest(session)) {
      const gameIndex = session.games.findIndex((sessionGame) => sessionGame.id === id)
      if (gameIndex >= 0) {
        practiceNavigation = {
          sessionId: session.id,
          sessionPath: `/practice/${session.id}?lang=${locale}`,
        }
      }
    }
  }

  const sharedProps = {
    gameId: id,
    locale,
    parentHandoffPath: growthLocale || practiceNavigation ? undefined : `/next-game?from=${id}&lang=${locale}`,
    practiceNavigation,
  }

  const content = (
    <>
        {game.game_type === 'matching_cards' ? (
          <MatchingCardsGame
            payload={game.payload}
            learningLanguage={game.learning_language ?? 'English'}
            instructions={game.instructions}
            finishedMessage={game.finished_message}
            wrongMessage={game.wrong_message}
            title={game.title}
            {...sharedProps}
          />
        ) : game.game_type === 'quiz' ? (
          <QuizGame
            payload={game.payload}
            learningLanguage={game.learning_language ?? 'English'}
            instructions={game.instructions}
            wrongMessage={game.wrong_message}
            finishedMessage={game.finished_message}
            title={game.title}
            {...sharedProps}
          />
        ) : game.game_type === 'fill_blank' ? (
          <FillBlankGame
            payload={game.payload}
            learningLanguage={game.learning_language ?? 'English'}
            instructions={game.instructions}
            wrongMessage={game.wrong_message}
            finishedMessage={game.finished_message}
            title={game.title}
            {...sharedProps}
          />
        ) : (
          <WordScrambleGame
            payload={game.payload}
            learningLanguage={game.learning_language ?? 'English'}
            instructions={game.instructions}
            wrongMessage={game.wrong_message}
            finishedMessage={game.finished_message}
            title={game.title}
            {...sharedProps}
          />
      )}
    </>
  )

  if (growthLocale) {
    const growthGame: GrowthGame = {
      id, title: game.title, subject: game.subject, game_type: game.game_type,
      learning_language: game.learning_language, translation_language: game.translation_language, target_age: game.target_age,
    }
    return <main><GrowthPlayProvider game={growthGame} locale={growthLocale}>{content}</GrowthPlayProvider></main>
  }

  return <main><PlayCounter gameId={id} />{content}</main>
}
