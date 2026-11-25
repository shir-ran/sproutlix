'use client'

import { useId, useRef, useState, type FormEvent } from 'react'
import { useRouter } from 'next/navigation'
import type { BulkGameType } from '@/lib/constants'
import type { AppLocale } from '@/lib/site-language'

const COPY = {
  en: {
    button: 'Switch template', title: 'Choose a new template', name: 'New game title', version: 'New version',
    description: 'Create a private game with the same words and translations. This uses one game credit.',
    cancel: 'Cancel', create: 'Create game', creating: 'Creating…',
    creditError: 'You have no game credits left.', incompatible: 'This template is no longer available for this game. Refresh the dashboard and try again.',
    error: 'Could not create the game. Please try again.',
    types: { word_scramble: 'Word Scramble', matching_cards: 'Matching Cards', quiz: 'Vocabulary Quiz' },
  },
  he: {
    button: 'החלפת תבנית', title: 'בחירת תבנית חדשה', name: 'שם המשחק החדש', version: 'גרסה חדשה',
    description: 'יוצרים משחק פרטי עם אותן מילים ואותם תרגומים. הפעולה משתמשת בזכות יצירה אחת.',
    cancel: 'ביטול', create: 'יצירת משחק', creating: 'יוצרים…',
    creditError: 'לא נשארו לך זכויות ליצירת משחקים.', incompatible: 'התבנית כבר לא זמינה למשחק הזה. רעננו את לוח הבקרה ונסו שוב.',
    error: 'לא הצלחנו ליצור את המשחק. נסו שוב.',
    types: { word_scramble: 'ערבוב אותיות', matching_cards: 'קלפים תואמים', quiz: 'חידון אוצר מילים' },
  },
} as const

export default function SwitchTemplateButton({ gameId, title, templates, locale }: {
  gameId: string; title: string; templates: BulkGameType[]; locale: AppLocale
}) {
  const copy = COPY[locale]
  const dialog = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  const descriptionId = useId()
  const router = useRouter()
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const suffix = ` – ${copy.version}`

  async function createGame(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (saving) return
    const form = new FormData(event.currentTarget)
    setSaving(true)
    setError('')

    try {
      const response = await fetch(`/api/games/${gameId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: form.get('title'), gameType: form.get('gameType') }),
      })
      const result = await response.json()
      if (!response.ok || !result.gameId) {
        setError(result.error === 'insufficient_game_credits' ? copy.creditError
          : result.error === 'incompatible_template' ? copy.incompatible : copy.error)
        return
      }
      dialog.current?.close()
      router.push(`/play/${result.gameId}?lang=${locale}`)
      router.refresh()
    } catch {
      setError(copy.error)
    } finally {
      setSaving(false)
    }
  }

  return (
    <>
      <button type="button" onClick={() => { setError(''); dialog.current?.showModal() }}
        className="flex-1 rounded-lg bg-indigo-50 px-3 py-2 text-sm font-medium text-indigo-700 hover:bg-indigo-100">
        {copy.button}
      </button>
      <dialog ref={dialog} aria-labelledby={titleId} aria-describedby={descriptionId}
        onCancel={event => { if (saving) event.preventDefault() }}
        className="m-auto w-[min(92vw,28rem)] rounded-2xl bg-white p-6 text-gray-900 shadow-xl backdrop:bg-gray-950/60">
        <h2 id={titleId} className="text-xl font-bold">{copy.title}</h2>
        <p id={descriptionId} className="mt-2 text-sm leading-6 text-gray-600">{copy.description}</p>
        <form className="mt-4" onSubmit={createGame}>
          <fieldset disabled={saving} className="space-y-4">
            <select aria-label={copy.title} name="gameType" required className="w-full rounded-xl border border-gray-300 p-3">
              {templates.map(type => <option key={type} value={type}>{copy.types[type]}</option>)}
            </select>
            <label className="block text-sm font-medium">
              {copy.name}
              <input type="text" name="title" required maxLength={200} dir="auto" defaultValue={`${title.slice(0, 200 - suffix.length)}${suffix}`}
                className="mt-1 w-full rounded-xl border border-gray-300 p-3" />
            </label>
            {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
            <div className="flex flex-wrap justify-end gap-2">
              <button type="button" onClick={() => dialog.current?.close()} className="rounded-xl bg-gray-100 px-4 py-2 text-sm font-semibold">{copy.cancel}</button>
              <button type="submit" className="rounded-xl bg-indigo-700 px-4 py-2 text-sm font-semibold text-white disabled:opacity-60">{saving ? copy.creating : copy.create}</button>
            </div>
          </fieldset>
        </form>
      </dialog>
    </>
  )
}
