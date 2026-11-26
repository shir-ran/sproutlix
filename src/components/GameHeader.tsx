import Link from 'next/link'
import type { AppLocale } from '@/lib/site-language'
import SpeechToggleButton from '@/components/SpeechToggleButton'
import { useGrowthPlay } from '@/components/GrowthPlay'
import { growthCopy } from '@/lib/growth-copy'

interface GameHeaderProps {
  gameTitle?: string | null
  practiceBoardPath?: string
  locale?: AppLocale
}

export default function GameHeader({ gameTitle, practiceBoardPath, locale = 'en' }: GameHeaderProps) {
  const growth = useGrowthPlay()
  const boardPath = growth?.boardPath ?? practiceBoardPath
  const backLabel = growth ? growthCopy[growth.locale].back : locale === 'he' ? 'ללוח המשימות' : 'Mission board'

  return (
    <header className="bg-white border-b border-gray-200 px-3 py-2 sm:px-6 sm:py-3 sticky top-0 z-10">
      <div className="max-w-4xl mx-auto flex items-center justify-between gap-3">
        {boardPath ? (
          <Link
            href={boardPath}
            aria-label={backLabel}
            className="flex min-h-11 shrink-0 touch-manipulation items-center gap-2 rounded-xl bg-indigo-100 px-3 py-2 text-sm font-black text-indigo-800 transition hover:bg-indigo-200 active:scale-95"
          >
            <span aria-hidden="true">{growth ? '🌱' : locale === 'he' ? '→' : '←'}</span>
            <span className="hidden sm:inline">{backLabel}</span>
            {!growth && <span className="sm:hidden">🎯</span>}
          </Link>
        ) : (
          <Link href="/" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
            <span className="text-base sm:text-lg font-bold text-green-600">🌱 Sproutlix</span>
          </Link>
        )}
        {gameTitle && (
          <div className="flex-1 text-center">
            <h2 className="text-sm sm:text-base font-semibold text-gray-700 truncate">{gameTitle}</h2>
          </div>
        )}
        <div className={boardPath ? 'flex w-11 shrink-0 justify-end sm:w-36' : 'flex w-11 shrink-0 justify-end'}>
          <SpeechToggleButton locale={growth?.locale ?? locale} />
        </div>
      </div>
    </header>
  )
}
