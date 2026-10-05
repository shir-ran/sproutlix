'use client'

import { useState } from 'react'
import { QRCodeSVG } from 'qrcode.react'
import type { AppLocale } from '@/lib/site-language'

const COPY = {
  en: {
    reveal: 'Want another game?', title: 'Ask a grown-up to scan this code',
    text: 'They can make a new game from the next list.', share: 'Send to a grown-up',
    copy: 'Copy parent link', copied: 'Link copied!', shareText: 'Create the next Sproutlix game from a new list.',
  },
  he: {
    reveal: 'רוצים משחק נוסף?', title: 'בקשו ממבוגר לסרוק את הקוד',
    text: 'כך אפשר ליצור משחק חדש מהרשימה הבאה.', share: 'שליחה למבוגר',
    copy: 'העתקת הקישור להורה', copied: 'הקישור הועתק!', shareText: 'צרו את משחק Sproutlix הבא מרשימה חדשה.',
  },
} as const

export default function ParentHandoff({ path, locale }: { path: string; locale: AppLocale }) {
  const copy = COPY[locale]
  const [expanded, setExpanded] = useState(false)
  const [url, setUrl] = useState('')
  const [copied, setCopied] = useState(false)

  async function copyLink() {
    if (!url) return
    await navigator.clipboard.writeText(url)
    setCopied(true)
    window.setTimeout(() => setCopied(false), 2000)
  }

  async function shareLink() {
    if (!url) return
    if (navigator.share) {
      try {
        await navigator.share({ title: 'Sproutlix', text: copy.shareText, url })
        return
      } catch (error) {
        if (error instanceof DOMException && error.name === 'AbortError') return
      }
    }
    await copyLink()
  }

  if (!expanded) {
    return (
      <button
        type="button"
        onClick={() => {
          setUrl(new URL(path, window.location.origin).toString())
          setExpanded(true)
        }}
        className="w-full rounded-2xl border border-green-200 bg-green-50 px-4 py-3 text-base font-bold text-green-800 transition hover:bg-green-100 active:scale-95"
      >
        🌱 {copy.reveal}
      </button>
    )
  }

  return (
    <section lang={locale} dir={locale === 'he' ? 'rtl' : 'ltr'} className="space-y-4 rounded-2xl border border-green-200 bg-green-50 p-4">
      <div>
        <h2 className="font-bold text-gray-900">{copy.title}</h2>
        <p className="mt-1 text-sm leading-6 text-gray-600">{copy.text}</p>
      </div>
      {url && (
        <div className="mx-auto w-fit rounded-2xl bg-white p-3 shadow-sm" aria-label={copy.title}>
          <QRCodeSVG value={url} size={156} level="M" marginSize={1} title={copy.title} />
        </div>
      )}
      <div className="grid gap-2">
        <button type="button" onClick={shareLink} className="rounded-xl bg-green-700 px-4 py-3 font-bold text-white transition hover:bg-green-800">
          {copy.share}
        </button>
        <button type="button" onClick={copyLink} className="rounded-xl border border-green-300 bg-white px-4 py-3 font-semibold text-green-800 transition hover:bg-green-100">
          {copied ? copy.copied : copy.copy}
        </button>
      </div>
    </section>
  )
}
