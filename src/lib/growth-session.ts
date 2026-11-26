import { MAX_RECOMMENDED_AGE, MIN_RECOMMENDED_AGE } from '@/lib/constants'
import { DEFAULT_LEARNING_LANGUAGE, LEARNING_LANGUAGES, type LearningLanguage } from '@/lib/learning-languages'

export const GROWTH_LOCALES = ['en', 'he', 'ru', 'ar'] as const
export type GrowthLocale = (typeof GROWTH_LOCALES)[number]
export const GROWTH_TRANSLATIONS = { en: 'English', he: 'Hebrew', ru: 'Russian', ar: 'Arabic' } as const
export const GROWTH_GAME_TYPES = ['word_scramble', 'matching_cards', 'quiz', 'fill_blank'] as const
export type GrowthGameType = (typeof GROWTH_GAME_TYPES)[number]
export type GrowthGame = {
  id: string
  title: string
  subject: string | null
  game_type: GrowthGameType
  learning_language: string | null
  translation_language: string
  target_age: number | null
}

export type GrowthSetup = { locale: GrowthLocale; language: LearningLanguage; age: number }
export type GrowthSession = GrowthSetup & { completed: string[]; includeOtherAges: boolean; playTimeMs: number }

export function isGrowthLocale(value: unknown): value is GrowthLocale {
  return GROWTH_LOCALES.some(locale => locale === value)
}

export function growthLanguages(locale: GrowthLocale) {
  return LEARNING_LANGUAGES.filter(language => language !== GROWTH_TRANSLATIONS[locale])
}

export function matchesGrowthGame(game: GrowthGame, session: GrowthSession) {
  return (game.learning_language ?? DEFAULT_LEARNING_LANGUAGE) === session.language
    && game.translation_language === GROWTH_TRANSLATIONS[session.locale]
    && (session.includeOtherAges || game.target_age === session.age)
}

export function readGrowthSession(raw: string): GrowthSession | null {
  try {
    const value = JSON.parse(raw)
    if (!isGrowthLocale(value?.locale) || !growthLanguages(value.locale).includes(value.language)
      || !Number.isInteger(value.age) || value.age < MIN_RECOMMENDED_AGE || value.age > MAX_RECOMMENDED_AGE
      || !Array.isArray(value.completed) || !value.completed.every((id: unknown) => typeof id === 'string')) return null
    return {
      locale: value.locale,
      language: value.language,
      age: value.age,
      completed: [...new Set<string>(value.completed)],
      includeOtherAges: value.includeOtherAges === true,
      playTimeMs: Number.isSafeInteger(value.playTimeMs) && value.playTimeMs >= 0 ? value.playTimeMs : 0,
    }
  } catch {
    return null
  }
}

const KEY = 'sproutlix:growth-session:v1'
const UPDATE = 'sproutlix:growth-session-change'
let memory = ''

export function growthSnapshot() {
  try {
    return sessionStorage.getItem(KEY) ?? memory
  } catch {
    return memory
  }
}

export function subscribeToGrowth(callback: () => void) {
  window.addEventListener(UPDATE, callback)
  return () => window.removeEventListener(UPDATE, callback)
}

function saveGrowthSession(session: GrowthSession) {
  memory = JSON.stringify(session)
  try {
    sessionStorage.setItem(KEY, memory)
  } catch {
    // The current page can still use progress in memory if storage is blocked.
  }
  window.dispatchEvent(new Event(UPDATE))
}

export function startGrowthSession(setup: GrowthSetup) {
  saveGrowthSession({ ...setup, completed: [], includeOtherAges: false, playTimeMs: 0 })
}

export function setGrowthAgeFilter(includeOtherAges: boolean) {
  const session = readGrowthSession(growthSnapshot())
  if (session) saveGrowthSession({ ...session, includeOtherAges })
}

export function completeGrowthGame(game: GrowthGame, elapsedMs: number) {
  const session = readGrowthSession(growthSnapshot())
  if (!session || !matchesGrowthGame(game, session) || session.completed.includes(game.id)) return
  const duration = Number.isFinite(elapsedMs) ? Math.max(0, Math.round(elapsedMs)) : 0
  saveGrowthSession({ ...session, completed: [...session.completed, game.id], playTimeMs: session.playTimeMs + duration })
}
