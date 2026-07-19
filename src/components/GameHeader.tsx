import Link from 'next/link'

interface GameHeaderProps {
  gameTitle?: string | null
}

export default function GameHeader({ gameTitle }: GameHeaderProps) {
  return (
    <header className="bg-white border-b border-gray-200 px-3 py-2 sm:px-6 sm:py-3 sticky top-0 z-10">
      <div className="max-w-4xl mx-auto flex items-center justify-between gap-3">
        <Link href="/dashboard" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
          <span className="text-base sm:text-lg font-bold text-green-600">🌱 Sproutlix</span>
        </Link>
        {gameTitle && (
          <div className="flex-1 text-center">
            <h2 className="text-sm sm:text-base font-semibold text-gray-700 truncate">{gameTitle}</h2>
          </div>
        )}
        <div className="w-8"></div>
      </div>
    </header>
  )
}
