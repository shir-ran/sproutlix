import CelebrationGif from '@/components/CelebrationGif'
import Link from 'next/link'

interface FinishedScreenProps {
  finishedMessage?: string
  correctCount?: number
  totalItems: number
  onRestart: () => void
  showScore?: boolean
  showCreatorCta?: boolean
}

export default function FinishedScreen({
  finishedMessage,
  correctCount,
  totalItems,
  onRestart,
  showScore = false,
  showCreatorCta = false,
}: FinishedScreenProps) {
  return (
    <div
      id="finished-screen"
      className="min-h-screen flex items-center justify-center"
      style={{ background: 'linear-gradient(135deg, #e0f2fe 0%, #dcfce7 100%)' }}
    >
      <div className="bg-white rounded-3xl shadow-2xl p-10 text-center space-y-6 w-full max-w-xs mx-4">
        <div style={{ fontSize: '5rem', lineHeight: '1.2' }}>
          <CelebrationGif />
        </div>
        {finishedMessage && (
          <p className="font-semibold text-gray-600" dir="auto" style={{ fontSize: '1.75rem' }}>
            {finishedMessage}
          </p>
        )}
        {showScore && correctCount !== undefined && (
          <div className="text-5xl font-black" style={{ color: '#16a34a' }}>
            {correctCount}/{totalItems}
          </div>
        )}
        <button
          onClick={onRestart}
          style={{ background: '#16a34a' }}
          className="w-full text-white font-black text-2xl py-5 rounded-2xl shadow-lg active:scale-95 transition-transform"
        >
          🔄
        </button>
        {showCreatorCta && (
          <div className="border-t border-gray-100 pt-5">
            <p className="text-sm font-semibold text-gray-500">Made with Sproutlix</p>
            <Link
              href="/?mode=signup#signup"
              className="mt-2 block w-full rounded-2xl bg-gray-900 px-4 py-3 text-base font-bold text-white shadow-md transition hover:bg-gray-800 active:scale-95"
            >
              Create one from your list →
            </Link>
          </div>
        )}
      </div>
    </div>
  )
}
