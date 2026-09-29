import Link from 'next/link'
import type { AppLocale } from '@/lib/site-language'

export default function LocaleToggle({
  locale,
  englishHref,
  hebrewHref,
}: {
  locale: AppLocale
  englishHref: string
  hebrewHref: string
}) {
  return (
    <nav aria-label={locale === 'he' ? 'בחירת שפה' : 'Choose language'} className="flex rounded-xl bg-gray-100 p-1" dir="ltr">
      {[
        { code: 'en' as const, label: 'EN', href: englishHref },
        { code: 'he' as const, label: 'עברית', href: hebrewHref },
      ].map((option) => (
        <Link
          key={option.code}
          href={option.href}
          lang={option.code}
          aria-current={locale === option.code ? 'page' : undefined}
          className={`rounded-lg px-3 py-1.5 text-sm font-bold transition ${
            locale === option.code
              ? 'bg-white text-green-700 shadow-sm'
              : 'text-gray-500 hover:text-green-700'
          }`}
        >
          {option.label}
        </Link>
      ))}
    </nav>
  )
}
