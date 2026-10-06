const eventName = (sessionId: string) => `sproutlix:practice-progress:${sessionId}`
const storageKey = (sessionId: string) => `sproutlix:practice:${sessionId}`

export function readPracticeProgress(sessionId: string): string[] {
  if (typeof window === 'undefined') return []

  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(storageKey(sessionId)) ?? '[]')
    return Array.isArray(parsed) ? parsed.filter((value): value is string => typeof value === 'string') : []
  } catch {
    return []
  }
}

export function readPracticeProgressSnapshot(sessionId: string) {
  if (typeof window === 'undefined') return '[]'
  return localStorage.getItem(storageKey(sessionId)) ?? '[]'
}

export function markPracticeGameComplete(sessionId: string, gameId: string) {
  try {
    const completed = new Set(readPracticeProgress(sessionId))
    completed.add(gameId)
    localStorage.setItem(storageKey(sessionId), JSON.stringify([...completed]))
    window.dispatchEvent(new Event(eventName(sessionId)))
  } catch {
    // Browser privacy settings must not interrupt the child's finish screen.
  }
}

export function subscribeToPracticeProgress(sessionId: string, onChange: () => void) {
  const handleStorage = (event: StorageEvent) => {
    if (event.key === storageKey(sessionId)) onChange()
  }

  window.addEventListener('storage', handleStorage)
  window.addEventListener(eventName(sessionId), onChange)

  return () => {
    window.removeEventListener('storage', handleStorage)
    window.removeEventListener(eventName(sessionId), onChange)
  }
}
