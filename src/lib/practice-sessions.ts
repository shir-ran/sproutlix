export const MIN_PRACTICE_SESSION_GAMES = 2
export const MAX_PRACTICE_SESSION_GAMES = 10
export const PRACTICE_SESSION_EXPIRY_DAYS = [1, 7, 30] as const

export interface PracticeSessionGame {
  id: string
  title: string
  subject: string | null
  game_type: string
  position: number
}

export interface PracticeSessionManifest {
  id: string
  title: string
  expires_at: string
  games: PracticeSessionGame[]
}

export interface PracticeNavigation {
  sessionId: string
  sessionPath: string
  nextGamePath?: string
}

export function isPracticeSessionManifest(value: unknown): value is PracticeSessionManifest {
  if (!value || typeof value !== 'object') return false
  const manifest = value as Partial<PracticeSessionManifest>

  return typeof manifest.id === 'string'
    && typeof manifest.title === 'string'
    && typeof manifest.expires_at === 'string'
    && Array.isArray(manifest.games)
    && manifest.games.every((game) => (
      game
      && typeof game.id === 'string'
      && typeof game.title === 'string'
      && typeof game.game_type === 'string'
      && typeof game.position === 'number'
    ))
}
