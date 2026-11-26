'use client'

import { useRef, useState } from 'react'
import { growthCopy } from '@/lib/growth-copy'
import type { GrowthSession } from '@/lib/growth-session'
import { getAppLocale } from '@/lib/site-language'

const labels = {
  en: { open: 'Share progress with a parent', heading: 'My Free Play progress 🌱', time: 'Recorded play time', invite: 'Can you make me another Sproutlix game?', send: 'Share', copy: 'Copy recap', copied: 'Recap copied.', select: 'Select and copy the recap below.', close: 'Close' },
  he: { open: 'שיתוף ההתקדמות עם הורה', heading: 'ההתקדמות שלי במשחק חופשי 🌱', time: 'זמן משחק שנמדד', invite: 'אפשר ליצור לי עוד משחק ב-Sproutlix?', send: 'שיתוף', copy: 'העתקת סיכום', copied: 'הסיכום הועתק.', select: 'סמנו והעתיקו את הסיכום שמופיע כאן.', close: 'סגירה' },
  ru: { open: 'Поделиться с родителем', heading: 'Мой прогресс в свободной игре 🌱', time: 'Записанное время игры', invite: 'Можешь создать для меня ещё одну игру в Sproutlix?', send: 'Поделиться', copy: 'Копировать итог', copied: 'Итог скопирован.', select: 'Выдели и скопируй итог ниже.', close: 'Закрыть' },
  ar: { open: 'مشاركة التقدم مع أحد الوالدين', heading: 'تقدمي في اللعب الحر 🌱', time: 'وقت اللعب المسجّل', invite: 'هل يمكنك إنشاء لعبة أخرى لي على Sproutlix؟', send: 'مشاركة', copy: 'نسخ الملخص', copied: 'تم نسخ الملخص.', select: 'حدّد الملخص أدناه وانسخه.', close: 'إغلاق' },
} as const

export default function GrowthProgressShare({ session, siteUrl }: { session: GrowthSession; siteUrl: string }) {
  const { locale, completed, playTimeMs } = session
  const copy = labels[locale]
  const [expanded, setExpanded] = useState(false)
  const [status, setStatus] = useState('')
  const recapField = useRef<HTMLTextAreaElement>(null)

  const seconds = Math.round(playTimeMs / 1000)
  const formatUnit = (unit: 'minute' | 'second', value: number) => new Intl.NumberFormat(locale, { style: 'unit', unit }).format(value)
  const duration = [seconds >= 60 ? formatUnit('minute', Math.floor(seconds / 60)) : '', formatUnit('second', seconds % 60)].filter(Boolean).join(' ')
  const parentLocale = getAppLocale(locale)
  const parentUrl = new URL('/login', siteUrl)
  parentUrl.searchParams.set('lang', parentLocale)
  parentUrl.searchParams.set('next', `/dashboard/create?lang=${parentLocale}`)
  const body = `${copy.heading}\n${growthCopy[locale].count(completed.length)}\n${copy.time}: ${duration}\n\n${copy.invite}`
  const recap = `${body}\n${parentUrl.toString()}`

  async function copyRecap() {
    try {
      await navigator.clipboard.writeText(recap)
      setStatus(copy.copied)
    } catch {
      recapField.current?.focus()
      recapField.current?.select()
      setStatus(copy.select)
    }
  }

  async function shareRecap() {
    if (navigator.share) {
      try {
        await navigator.share({ title: copy.heading, text: body, url: parentUrl.toString() })
        return
      } catch (error) {
        if (error instanceof DOMException && error.name === 'AbortError') return
      }
    }
    await copyRecap()
  }

  return (
    <div className="mt-4">
      <button type="button" aria-expanded={expanded} onClick={() => { setExpanded(!expanded); setStatus('') }}
        className="w-full rounded-xl bg-green-700 px-3 py-2.5 text-sm font-bold text-white transition hover:bg-green-800">
        {expanded ? copy.close : copy.open}
      </button>
      {expanded && (
        <div className="mt-3 space-y-2 text-start">
          <textarea ref={recapField} aria-label={copy.heading} readOnly value={recap} rows={7}
            className="w-full rounded-xl border border-green-200 bg-white p-3 text-sm text-gray-800" />
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={shareRecap} className="rounded-lg bg-green-700 px-3 py-2 text-sm font-semibold text-white hover:bg-green-800">{copy.send}</button>
            <button type="button" onClick={copyRecap} className="rounded-lg border border-green-300 bg-white px-3 py-2 text-sm font-semibold text-green-900 hover:bg-green-50">{copy.copy}</button>
          </div>
          <p role="status" className="text-sm font-medium text-green-900">{status}</p>
        </div>
      )}
    </div>
  )
}
