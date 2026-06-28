'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'

interface Props {
  gameId: string
  isPublic: boolean
}

export default function TogglePublicButton({ gameId, isPublic }: Props) {
  const [loading, setLoading] = useState(false)
  const [currentState, setCurrentState] = useState(isPublic)
  const router = useRouter()

  async function handleToggle() {
    setLoading(true)
    const supabase = createClient()
    await supabase
      .from('games')
      .update({ is_public: !currentState })
      .eq('id', gameId)
    setCurrentState(prev => !prev)
    setLoading(false)
    router.refresh()
  }

  return (
    <button
      id={`toggle-public-${gameId}`}
      onClick={handleToggle}
      disabled={loading}
      className={`flex-1 text-center text-sm font-medium px-3 py-2 rounded-lg transition-colors disabled:opacity-50 ${
        currentState
          ? 'bg-yellow-50 hover:bg-yellow-100 text-yellow-700'
          : 'bg-blue-50 hover:bg-blue-100 text-blue-600'
      }`}
    >
      {loading ? '...' : currentState ? '🔓 Public' : '🔒 Private'}
    </button>
  )
}