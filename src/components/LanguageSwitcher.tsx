import Link from 'next/link'
import { languageNames, locales, type Locale } from '@/lib/site-language'

export default function LanguageSwitcher({ path, locale }: { path: '/guide' | '/about'; locale: Locale }) {
  return (
    <nav aria-label="Choose language" className="flex flex-wrap justify-center gap-2">
      {locales.map((option) => (
        <Link
          key={option}
          href={`${path}?lang=${option}`}
          lang={option}
          aria-current={option === locale ? 'page' : undefined}
          className={`rounded-lg px-3 py-1.5 text-sm font-medium transition ${
            option === locale
              ? 'bg-green-700 text-white'
              : 'bg-white text-gray-700 ring-1 ring-gray-200 hover:bg-green-50 hover:text-green-800'
          }`}
        >
          {languageNames[option]}
        </Link>
      ))}
    </nav>
  )
}
