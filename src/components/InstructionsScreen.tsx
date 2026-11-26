import SpeechToggleButton from '@/components/SpeechToggleButton'
import Link from 'next/link'
import { useGrowthPlay } from '@/components/GrowthPlay'
import { growthCopy } from '@/lib/growth-copy'
import type { AppLocale } from '@/lib/site-language'

interface InstructionsScreenProps {
  instructions: string
  emoji?: string
  onStart: () => void
  locale?: AppLocale
}

export default function InstructionsScreen({ instructions, emoji = '📖', onStart, locale = 'en' }: InstructionsScreenProps) {
  const growth = useGrowthPlay()
  return (
    <div
      id="instructions-screen"
      className="min-h-screen flex items-start justify-center pt-12"
      style={{ background: 'linear-gradient(135deg, #e0f2fe 0%, #dcfce7 100%)' }}
    >
      <div className="fixed right-3 top-3 z-20">
        <SpeechToggleButton locale={growth?.locale ?? locale} />
      </div>
      <div className="bg-white rounded-3xl shadow-2xl p-10 text-center space-y-8 w-full max-w-xs mx-4">
        <div style={{ fontSize: '5rem', lineHeight: '1' }}>{emoji}</div>
        <p
          style={{ fontSize: '1.75rem' }}
          className="text-gray-600 font-medium leading-relaxed"
          dir="auto"
        >
          {instructions}
        </p>
        <button
          onClick={onStart}
          style={{ background: '#16a34a' }}
          className="w-full text-white font-black text-2xl py-5 rounded-2xl shadow-lg active:scale-95 transition-transform"
        >
          ▶
        </button>
        {growth && <Link href={growth.boardPath} className="inline-block font-semibold text-green-800 hover:underline">
          {growthCopy[growth.locale].back}
        </Link>}
      </div>
    </div>
  )
}
