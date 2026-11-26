'use client'

import { useSearchParams } from 'next/navigation'
import Link from 'next/link'
import LocaleToggle from '@/components/LocaleToggle'
import SignOutButton from '@/components/SignOutButton'
import WhatsAppSupportLink from '@/components/WhatsAppSupportLink'
import { getAppLocale, getDirection } from '@/lib/site-language'

export default function DashboardShell({ children, email, whatsappHref }: {
  children: React.ReactNode
  email?: string
  whatsappHref?: string
}) {
  const searchParams = useSearchParams()
  const locale = getAppLocale(searchParams.get('lang') ?? undefined)
  const params = new URLSearchParams(searchParams.toString())
  params.set('lang', 'en')
  const englishHref = `/dashboard?${params.toString()}`
  params.set('lang', 'he')
  const hebrewHref = `/dashboard?${params.toString()}`
  const copy = locale === 'he'
    ? { guide: 'מדריך', about: 'אודות', signOut: 'התנתקות' }
    : { guide: 'Guide', about: 'About', signOut: 'Sign out' }

  return (
    <div lang={locale} dir={getDirection(locale)} className="min-h-screen bg-gray-50">
      <nav className="border-b border-gray-200 bg-white px-4 py-3 sm:px-6">
        <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-3">
          <Link href={`/dashboard?lang=${locale}`} className="text-lg font-bold text-green-600">🌱 Sproutlix</Link>
          <div className="flex flex-wrap items-center justify-end gap-x-4 gap-y-2">
            <Link href={`/free-play?lang=${locale}`} className="text-sm font-semibold text-green-700 hover:underline">
              {locale === 'he' ? 'משחק חופשי' : 'Free Play'}
            </Link>
            <Link href={`/guide?lang=${locale}`} className="text-sm font-medium text-gray-600 hover:text-green-700 hover:underline">
              {copy.guide}
            </Link>
            <Link href={`/about?lang=${locale}`} className="text-sm font-medium text-gray-600 hover:text-green-700 hover:underline">
              {copy.about}
            </Link>
            <WhatsAppSupportLink href={whatsappHref} locale={locale}
              className="text-sm font-semibold text-green-700 hover:text-green-800 hover:underline" />
            <LocaleToggle locale={locale} englishHref={englishHref} hebrewHref={hebrewHref} />
            <span dir="ltr" className="max-w-40 truncate text-sm text-gray-500">{email}</span>
            <SignOutButton locale={locale} label={copy.signOut} />
          </div>
        </div>
      </nav>

      <main className="mx-auto max-w-4xl px-6 py-8">
        {children}
      </main>
    </div>
  )
}
