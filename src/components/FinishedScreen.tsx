import CelebrationGif from '@/components/CelebrationGif'

interface FinishedScreenProps {
  finishedMessage?: string
  correctCount?: number
  totalItems: number
  onRestart: () => void
  showScore?: boolean
}

export default function FinishedScreen({
  finishedMessage,
  correctCount,
  totalItems,
  onRestart,
  showScore = false,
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
      </div>
    </div>
  )
}
