'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import type { AppLocale } from '@/lib/site-language'

interface Props {
  gameId: string
  locale?: AppLocale
}

export default function DeleteGameButton({ gameId, locale = 'en' }: Props) {
  const [confirming, setConfirming] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const router = useRouter()

  async function handleDelete() {
    setDeleting(true)
    const supabase = createClient()
    await supabase.from('games').delete().eq('id', gameId)
    router.refresh()
  }

  if (confirming) {
    return (
      <div id={`delete-confirm-${gameId}`} className="flex gap-2">
        <button
          onClick={handleDelete}
          disabled={deleting}
          className="flex-1 text-center text-sm bg-red-500 hover:bg-red-600 text-white font-medium px-3 py-2 rounded-lg transition-colors disabled:opacity-50"
        >
          {deleting ? '...' : locale === 'he' ? 'אישור' : 'Confirm'}
        </button>
        <button
          onClick={() => setConfirming(false)}
          className="flex-1 text-center text-sm bg-gray-100 hover:bg-gray-200 text-gray-600 font-medium px-3 py-2 rounded-lg transition-colors"
        >
          {locale === 'he' ? 'ביטול' : 'Cancel'}
        </button>
      </div>
    )
  }

  return (
    <button
      id={`delete-button-${gameId}`}
      onClick={() => setConfirming(true)}
      className="flex-1 text-center text-sm bg-red-50 hover:bg-red-100 text-red-500 font-medium px-3 py-2 rounded-lg transition-colors"
    >
      {locale === 'he' ? 'מחיקה' : 'Delete'}
    </button>
  )
}
