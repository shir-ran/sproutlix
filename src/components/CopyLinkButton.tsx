'use client'

import type { AppLocale } from '@/lib/site-language'

interface Props {
  gameId: string
  locale?: AppLocale
}

export default function CopyLinkButton({ gameId, locale = 'en' }: Props) {
  function handleCopy() {
    navigator.clipboard.writeText(`${window.location.origin}/play/${gameId}?lang=${locale}`)
  }

  return (
    <button
      onClick={handleCopy}
      className="flex-1 text-center text-sm bg-gray-50 hover:bg-gray-100 text-gray-600 font-medium px-3 py-2 rounded-lg transition-colors"
    >
      {locale === 'he' ? 'העתקת קישור' : 'Copy Link'}
    </button>
  )
}
