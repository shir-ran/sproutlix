'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import type { AppLocale } from '@/lib/site-language'

export interface PracticeSessionBuilderGame {
  id: string
  title: string
}

interface Props {
  games: PracticeSessionBuilderGame[]
  locale: AppLocale
  onClose: () => void
}

const COPY = {
  en: {
    heading: 'Create a practice session',
    description: 'Arrange the games, choose how long the link should work, and share one link with your child.',
    defaultTitle: "Today's language practice",
    title: 'Session name',
    expires: 'Link expires after',
    days: { 1: '24 hours', 7: '7 days', 30: '30 days' },
    order: 'Game order',
    up: 'Move up',
    down: 'Move down',
    close: 'Cancel',
    create: 'Create share link',
    creating: 'Creating…',
    ready: 'The practice link is ready',
    copy: 'Copy link',
    copied: 'Copied!',
    share: 'Share',
    createAnother: 'Close',
    error: 'Could not create the practice session. Please try again.',
    shareText: 'Here is your Sproutlix practice session.',
    validUntil: 'This link is active until',
  },
  he: {
    heading: 'יצירת תרגול להיום',
    description: 'סדרו את המשחקים, בחרו לכמה זמן הקישור יהיה פעיל ושלחו לילד קישור אחד.',
    defaultTitle: 'תרגול השפה להיום',
    title: 'שם התרגול',
    expires: 'הקישור יפוג לאחר',
    days: { 1: '24 שעות', 7: '7 ימים', 30: '30 ימים' },
    order: 'סדר המשחקים',
    up: 'העברה למעלה',
    down: 'העברה למטה',
    close: 'ביטול',
    create: 'יצירת קישור לשיתוף',
    creating: 'יוצר קישור…',
    ready: 'הקישור לתרגול מוכן',
    copy: 'העתקת הקישור',
    copied: 'הועתק!',
    share: 'שיתוף',
    createAnother: 'סגירה',
    error: 'לא הצלחנו ליצור את התרגול. נסו שוב.',
    shareText: 'הנה התרגול שלך ב־Sproutlix.',
    validUntil: 'הקישור פעיל עד',
  },
} as const

export default function PracticeSessionBuilder({ games, locale, onClose }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const copy = COPY[locale]
  const [orderedGames, setOrderedGames] = useState(games)
  const [title, setTitle] = useState<string>(copy.defaultTitle)
  const [expiresInDays, setExpiresInDays] = useState<1 | 7 | 30>(7)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [createdPath, setCreatedPath] = useState('')
  const [createdExpiresAt, setCreatedExpiresAt] = useState('')
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    // showModal() promotes the native dialog to the top layer and lets the browser manage focus, page inertness, and Escape/back dismissal.
    if (!dialogRef.current?.open) dialogRef.current?.showModal()
  }, [])

  const shareUrl = useMemo(() => {
    if (!createdPath || typeof window === 'undefined') return ''
    const url = new URL(createdPath, window.location.origin)
    url.searchParams.set('lang', locale)
    return url.toString()
  }, [createdPath, locale])

  function move(index: number, offset: -1 | 1) {
    const destination = index + offset
    if (destination < 0 || destination >= orderedGames.length) return

    setOrderedGames((current) => {
      const next = [...current]
      ;[next[index], next[destination]] = [next[destination], next[index]]
      return next
    })
  }

  async function createSession() {
    if (!title.trim() || submitting) return
    setSubmitting(true)
    setError('')

    try {
      const response = await fetch('/api/practice-sessions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: title.trim(),
          expiresInDays,
          gameIds: orderedGames.map((game) => game.id),
        }),
      })
      const result = await response.json() as { path?: string; expiresAt?: string }
      if (!response.ok || !result.path) throw new Error('Create failed')
      setCreatedPath(result.path)
      setCreatedExpiresAt(result.expiresAt ?? '')
    } catch {
      setError(copy.error)
    } finally {
      setSubmitting(false)
    }
  }

  async function copyLink() {
    await navigator.clipboard.writeText(shareUrl)
    setCopied(true)
    window.setTimeout(() => setCopied(false), 1800)
  }

  async function shareLink() {
    if (!navigator.share) {
      await copyLink()
      return
    }

    try {
      await navigator.share({ title, text: copy.shareText, url: shareUrl })
    } catch {
      // Closing the native share sheet is not an error the user needs to see.
    }
  }

  function closeDialog() {
    dialogRef.current?.close()
  }

  // The native element already exposes dialog semantics, so duplicating role="dialog" or aria-modal would create conflicting accessibility information.
  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="practice-session-heading"
      closedby="any"
      onClose={onClose}
      className="m-auto max-h-[90vh] w-[calc(100%-2rem)] max-w-lg overflow-y-auto rounded-3xl bg-transparent p-0 shadow-2xl backdrop:bg-gray-950/50"
    >
      <div className="bg-white p-6" dir={locale === 'he' ? 'rtl' : 'ltr'}>
        {!createdPath ? (
          <>
            <h2 id="practice-session-heading" className="text-2xl font-black text-gray-900">{copy.heading}</h2>
            <p className="mt-2 text-sm leading-6 text-gray-500">{copy.description}</p>

            <label className="mt-6 block text-sm font-bold text-gray-700" htmlFor="practice-session-title">{copy.title}</label>
            <input
              id="practice-session-title"
              value={title}
              maxLength={120}
              autoFocus
              onChange={(event) => setTitle(event.target.value)}
              className="mt-2 w-full rounded-xl border border-gray-200 px-4 py-3 text-gray-900 focus:border-green-500 focus:outline-none focus:ring-2 focus:ring-green-100"
            />

            <label className="mt-5 block text-sm font-bold text-gray-700" htmlFor="practice-session-expiry">{copy.expires}</label>
            <select
              id="practice-session-expiry"
              value={expiresInDays}
              onChange={(event) => setExpiresInDays(Number(event.target.value) as 1 | 7 | 30)}
              className="mt-2 w-full rounded-xl border border-gray-200 px-4 py-3 text-gray-900 focus:border-green-500 focus:outline-none focus:ring-2 focus:ring-green-100"
            >
              {([1, 7, 30] as const).map((days) => <option key={days} value={days}>{copy.days[days]}</option>)}
            </select>

            <h3 className="mt-6 text-sm font-bold text-gray-700">{copy.order}</h3>
            <ol className="mt-2 space-y-2">
              {orderedGames.map((game, index) => (
                <li key={game.id} className="flex items-center gap-3 rounded-xl border border-gray-100 bg-gray-50 p-3">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-green-100 font-black text-green-700">{index + 1}</span>
                  <span className="min-w-0 flex-1 truncate text-sm font-semibold text-gray-800">{game.title}</span>
                  <div className="flex gap-1">
                    <button type="button" onClick={() => move(index, -1)} disabled={index === 0} aria-label={`${copy.up}: ${game.title}`} className="rounded-lg border border-gray-200 bg-white px-2 py-1 text-gray-600 disabled:opacity-30">↑</button>
                    <button type="button" onClick={() => move(index, 1)} disabled={index === orderedGames.length - 1} aria-label={`${copy.down}: ${game.title}`} className="rounded-lg border border-gray-200 bg-white px-2 py-1 text-gray-600 disabled:opacity-30">↓</button>
                  </div>
                </li>
              ))}
            </ol>

            {error && <p role="alert" className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">{error}</p>}
            <div className="mt-6 flex gap-3">
              <button type="button" onClick={closeDialog} className="flex-1 rounded-xl border border-gray-200 px-4 py-3 font-bold text-gray-600 hover:bg-gray-50">{copy.close}</button>
              <button type="button" onClick={createSession} disabled={!title.trim() || submitting} className="flex-[2] rounded-xl bg-green-600 px-4 py-3 font-bold text-white hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50">{submitting ? copy.creating : copy.create}</button>
            </div>
          </>
        ) : (
          <div className="py-4 text-center">
            <p className="text-5xl" aria-hidden="true">🔗</p>
            <h2 id="practice-session-heading" className="mt-4 text-2xl font-black text-gray-900">{copy.ready}</h2>
            {createdExpiresAt && (
              <p className="mt-3 rounded-xl bg-amber-50 px-4 py-3 text-sm font-bold text-amber-900">
                {copy.validUntil}: {new Intl.DateTimeFormat(locale === 'he' ? 'he-IL' : 'en-IL', {
                  day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit',
                }).format(new Date(createdExpiresAt))}
              </p>
            )}
            <p className="mt-3 break-all rounded-xl bg-gray-50 p-3 text-sm text-gray-600" dir="ltr">{shareUrl}</p>
            <div className="mt-6 grid grid-cols-2 gap-3">
              <button type="button" onClick={copyLink} className="rounded-xl bg-green-600 px-4 py-3 font-bold text-white hover:bg-green-700">{copied ? copy.copied : copy.copy}</button>
              <button type="button" onClick={shareLink} className="rounded-xl bg-blue-600 px-4 py-3 font-bold text-white hover:bg-blue-700">{copy.share}</button>
            </div>
            <button type="button" onClick={closeDialog} className="mt-4 text-sm font-bold text-gray-500 hover:text-gray-700 hover:underline">{copy.createAnother}</button>
          </div>
        )}
      </div>
    </dialog>
  )
}
