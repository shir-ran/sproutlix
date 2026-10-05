import type { AppLocale } from '@/lib/site-language'

const ALLOWED_PATHS = new Set(['/dashboard', '/dashboard/create', '/next-game'])

export function getSafeNextPath(value: string | null | undefined, locale: AppLocale) {
  const fallback = `/dashboard?lang=${locale}`
  if (!value || !value.startsWith('/') || value.startsWith('//')) return fallback

  try {
    const parsed = new URL(value, 'https://sproutlix.local')
    if (parsed.origin !== 'https://sproutlix.local' || !ALLOWED_PATHS.has(parsed.pathname)) {
      return fallback
    }

    return `${parsed.pathname}${parsed.search}`
  } catch {
    return fallback
  }
}

export function setNextPathLocale(path: string, locale: AppLocale) {
  const parsed = new URL(path, 'https://sproutlix.local')
  parsed.searchParams.set('lang', locale)
  return `${parsed.pathname}${parsed.search}`
}
