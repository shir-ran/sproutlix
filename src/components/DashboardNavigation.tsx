import Link from 'next/link'
import type { AppLocale } from '@/lib/site-language'

const sections = [
  { tab: 'my', id: 'tab-my-games', en: 'My Games', he: 'המשחקים שלי' },
  { tab: 'practice', id: 'tab-practice-sessions', en: 'Practice Sessions', he: 'תרגולים שיצרתי' },
  { tab: 'public', id: 'tab-public-games', en: 'Public Games', he: 'משחקים ציבוריים' },
  { tab: 'account', id: 'tab-account', en: 'Account', he: 'החשבון שלי' },
] as const

type GameTab = Exclude<(typeof sections)[number]['tab'], 'account'>

export default function DashboardNavigation({ tab, locale, gameLinks }: {
  tab: string
  locale: AppLocale
  gameLinks?: Record<GameTab, string>
}) {
  return (
    <nav id="tab-switcher" aria-label={locale === 'he' ? 'חלקי הדשבורד' : 'Dashboard sections'} className="flex max-w-full flex-wrap gap-1 rounded-2xl bg-gray-100 p-1">
      {sections.map(section => (
        <Link
          key={section.tab}
          id={section.id}
          href={(section.tab !== 'account' && gameLinks?.[section.tab]) || `/dashboard?lang=${locale}&tab=${section.tab}`}
          aria-current={tab === section.tab ? 'page' : undefined}
          className={`shrink-0 rounded-xl px-4 py-2 text-sm font-semibold transition-colors ${
            tab === section.tab
              ? `bg-white shadow-sm ${section.tab === 'practice' ? 'text-blue-700' : 'text-green-700'}`
              : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          {section[locale]}
        </Link>
      ))}
    </nav>
  )
}
