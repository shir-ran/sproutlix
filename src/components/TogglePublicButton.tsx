'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { MAX_RECOMMENDED_AGE, MIN_RECOMMENDED_AGE } from '@/lib/constants'

interface Props {
  gameId: string
  isPublic: boolean
  targetAge: number | null
}

export default function TogglePublicButton({ gameId, isPublic, targetAge }: Props) {
  const [loading, setLoading] = useState(false)
  const [currentState, setCurrentState] = useState(isPublic)
  const [currentAge, setCurrentAge] = useState<number | null>(targetAge)
  const [ageInput, setAgeInput] = useState(targetAge?.toString() ?? '')
  const [showPublishDialog, setShowPublishDialog] = useState(false)
  const [error, setError] = useState('')
  const router = useRouter()

  async function updateVisibility(nextPublic: boolean, nextAge: number | null) {
    setLoading(true)
    setError('')
    try {
      const response = await fetch(`/api/games/${gameId}/visibility`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isPublic: nextPublic, targetAge: nextAge }),
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.error || 'Could not update game visibility')

      setCurrentState(data.isPublic)
      setCurrentAge(data.targetAge)
      setAgeInput(data.targetAge?.toString() ?? '')
      setShowPublishDialog(false)
      router.refresh()
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Could not update game visibility')
    } finally {
      setLoading(false)
    }
  }

  function handleToggle() {
    if (currentState) {
      void updateVisibility(false, currentAge)
      return
    }
    setError('')
    setShowPublishDialog(true)
  }

  function handlePublish() {
    const nextAge = ageInput === '' ? null : Number(ageInput)
    if (nextAge !== null && (!Number.isInteger(nextAge) || nextAge < MIN_RECOMMENDED_AGE || nextAge > MAX_RECOMMENDED_AGE)) {
      setError(`Choose an age from ${MIN_RECOMMENDED_AGE} to ${MAX_RECOMMENDED_AGE}, or leave it blank.`)
      return
    }
    void updateVisibility(true, nextAge)
  }

  return (
    <>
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

      {showPublishDialog && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-gray-950/45 p-4"
          role="presentation"
          onMouseDown={event => {
            if (event.currentTarget === event.target && !loading) setShowPublishDialog(false)
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby={`publish-title-${gameId}`}
            className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl"
          >
            <h2 id={`publish-title-${gameId}`} className="text-xl font-bold text-gray-800">
              Publish this game?
            </h2>
            <p className="mt-2 text-sm text-gray-500">
              What age is this game best for? This is optional and helps parents find a good match.
            </p>

            <label className="mt-5 block text-sm font-semibold text-gray-700" htmlFor={`publish-age-${gameId}`}>
              Recommended age <span className="font-normal text-gray-400">(optional)</span>
            </label>
            <input
              id={`publish-age-${gameId}`}
              type="number"
              inputMode="numeric"
              min={MIN_RECOMMENDED_AGE}
              max={MAX_RECOMMENDED_AGE}
              value={ageInput}
              onChange={event => setAgeInput(event.target.value)}
              placeholder="e.g. 9"
              className="mt-2 w-full rounded-xl border border-gray-200 px-4 py-3 text-gray-800 focus:border-transparent focus:outline-none focus:ring-2 focus:ring-green-500"
              autoFocus
            />
            <p className="mt-1 text-xs text-gray-400">Ages {MIN_RECOMMENDED_AGE}–{MAX_RECOMMENDED_AGE}</p>

            {error && <p className="mt-3 text-sm text-red-600">{error}</p>}

            <div className="mt-6 flex gap-3">
              <button
                type="button"
                onClick={() => setShowPublishDialog(false)}
                disabled={loading}
                className="flex-1 rounded-xl bg-gray-100 px-4 py-3 font-semibold text-gray-700 hover:bg-gray-200 disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handlePublish}
                disabled={loading}
                className="flex-1 rounded-xl bg-green-600 px-4 py-3 font-semibold text-white hover:bg-green-700 disabled:bg-green-300"
              >
                {loading ? 'Publishing…' : 'Publish'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
