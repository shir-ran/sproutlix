'use client'

import Link from 'next/link'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import type { AppLocale } from '@/lib/site-language'

export interface PracticeSessionSummary {
  id: string
  title: string
  created_at: string
  expires_at: string
  revoked_at: string | null
  game_count: number
  status: 'active' | 'expired' | 'revoked'
}

interface Props {
  sessions: PracticeSessionSummary[]
  locale: AppLocale
}

const COPY = {
  en: {
    emptyTitle: 'No practice sessions yet',
    emptyText: 'Select one or more games under My Games and create one shareable mission board.',
    goToGames: 'Choose games',
    games: (count: number) => `${count} game${count === 1 ? '' : 's'}`,
    created: 'Created',
    expires: 'Expires',
    expired: 'Expired',
    revoked: 'Link disabled',
    active: 'Active',
    preview: 'Preview',
    copy: 'Copy link',
    copied: 'Copied!',
    share: 'Share',
    revoke: 'Disable link',
    revoking: 'Disabling…',
    confirm: 'Disable this link? Your child will no longer be able to open this practice session.',
    error: 'Could not disable the link. Please try again.',
    shareText: 'Here is your Sproutlix practice session.',
  },
  he: {
    emptyTitle: 'עדיין לא נוצרו תרגולים',
    emptyText: 'בחרו משחק אחד או יותר תחת „המשחקים שלי” וצרו מהם לוח משימות לשיתוף.',
    goToGames: 'בחירת משחקים',
    games: (count: number) => `${count} משחקים`,
    created: 'נוצר',
    expires: 'בתוקף עד',
    expired: 'פג תוקף',
    revoked: 'הקישור בוטל',
    active: 'פעיל',
    preview: 'תצוגה מקדימה',
    copy: 'העתקת קישור',
    copied: 'הועתק!',
    share: 'שיתוף',
    revoke: 'ביטול הקישור',
    revoking: 'מבטל…',
    confirm: 'לבטל את הקישור? לאחר הביטול הילד לא יוכל לפתוח את התרגול.',
    error: 'לא הצלחנו לבטל את הקישור. נסו שוב.',
    shareText: 'הנה התרגול שלך ב־Sproutlix.',
  },
} as const

function formatDate(value: string, locale: AppLocale) {
  return new Intl.DateTimeFormat(locale === 'he' ? 'he-IL' : 'en-IL', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(value))
}

export default function PracticeSessionsPanel({ sessions, locale }: Props) {
  const copy = COPY[locale]
  const router = useRouter()
  const [copiedId, setCopiedId] = useState('')
  const [revokingId, setRevokingId] = useState('')
  const [errorId, setErrorId] = useState('')

  function getShareUrl(id: string) {
    const url = new URL(`/practice/${id}`, window.location.origin)
    url.searchParams.set('lang', locale)
    return url.toString()
  }

  async function copyLink(id: string) {
    await navigator.clipboard.writeText(getShareUrl(id))
    setCopiedId(id)
    window.setTimeout(() => setCopiedId(''), 1800)
  }

  async function shareSession(session: PracticeSessionSummary) {
    const url = getShareUrl(session.id)
    if (!navigator.share) {
      await copyLink(session.id)
      return
    }

    try {
      await navigator.share({ title: session.title, text: copy.shareText, url })
    } catch {
      // Closing the native share sheet needs no error message.
    }
  }

  async function revokeSession(id: string) {
    if (!window.confirm(copy.confirm)) return
    setRevokingId(id)
    setErrorId('')

    try {
      const response = await fetch(`/api/practice-sessions/${id}`, { method: 'DELETE' })
      if (!response.ok) throw new Error('Revoke failed')
      router.refresh()
    } catch {
      setErrorId(id)
    } finally {
      setRevokingId('')
    }
  }

  if (sessions.length === 0) {
    return (
      <div className="rounded-3xl border-2 border-dashed border-blue-200 bg-blue-50 px-6 py-16 text-center">
        <p className="text-5xl" aria-hidden="true">🎯</p>
        <h2 className="mt-4 text-xl font-black text-gray-800">{copy.emptyTitle}</h2>
        <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-gray-500">{copy.emptyText}</p>
        <Link href={`/dashboard?tab=my&lang=${locale}`} className="mt-6 inline-flex rounded-xl bg-blue-600 px-5 py-3 font-bold text-white hover:bg-blue-700">
          {copy.goToGames}
        </Link>
      </div>
    )
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {sessions.map((session) => {
        const revoked = session.status === 'revoked'
        const active = session.status === 'active'

        return (
          <article key={session.id} className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <h2 className="truncate text-lg font-black text-gray-900" dir="auto">{session.title}</h2>
                <p className="mt-1 text-sm font-semibold text-gray-500">🎮 {copy.games(session.game_count)}</p>
              </div>
              <span className={`shrink-0 rounded-full px-3 py-1 text-xs font-black ${active ? 'bg-green-100 text-green-800' : revoked ? 'bg-red-100 text-red-700' : 'bg-gray-100 text-gray-600'}`}>
                {active ? copy.active : revoked ? copy.revoked : copy.expired}
              </span>
            </div>

            <dl className="mt-4 space-y-2 rounded-xl bg-gray-50 p-3 text-sm">
              <div className="flex justify-between gap-3"><dt className="font-semibold text-gray-500">{copy.created}</dt><dd className="text-gray-700">{formatDate(session.created_at, locale)}</dd></div>
              <div className="flex justify-between gap-3"><dt className="font-semibold text-gray-500">{copy.expires}</dt><dd className="font-bold text-gray-800">{formatDate(session.expires_at, locale)}</dd></div>
            </dl>

            {active && (
              <div className="mt-4 grid grid-cols-2 gap-2">
                <Link href={`/practice/${session.id}?lang=${locale}`} className="rounded-xl bg-blue-50 px-3 py-2.5 text-center text-sm font-bold text-blue-700 hover:bg-blue-100">{copy.preview}</Link>
                <button type="button" onClick={() => copyLink(session.id)} className="rounded-xl bg-green-50 px-3 py-2.5 text-sm font-bold text-green-700 hover:bg-green-100">{copiedId === session.id ? copy.copied : copy.copy}</button>
                <button type="button" onClick={() => shareSession(session)} className="rounded-xl bg-violet-50 px-3 py-2.5 text-sm font-bold text-violet-700 hover:bg-violet-100">{copy.share}</button>
                <button type="button" disabled={revokingId === session.id} onClick={() => revokeSession(session.id)} className="rounded-xl bg-red-50 px-3 py-2.5 text-sm font-bold text-red-700 hover:bg-red-100 disabled:opacity-50">{revokingId === session.id ? copy.revoking : copy.revoke}</button>
              </div>
            )}
            {errorId === session.id && <p role="alert" className="mt-3 text-sm font-semibold text-red-700">{copy.error}</p>}
          </article>
        )
      })}
    </div>
  )
}
