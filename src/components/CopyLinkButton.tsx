'use client'

interface Props {
  gameId: string
}

export default function CopyLinkButton({ gameId }: Props) {
  function handleCopy() {
    navigator.clipboard.writeText(`${window.location.origin}/play/${gameId}`)
  }

  return (
    <button
      onClick={handleCopy}
      className="flex-1 text-center text-sm bg-gray-50 hover:bg-gray-100 text-gray-600 font-medium px-3 py-2 rounded-lg transition-colors"
    >
      Copy Link
    </button>
  )
}