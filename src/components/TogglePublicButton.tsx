'use client'

import { useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { MAX_RECOMMENDED_AGE, MIN_RECOMMENDED_AGE } from '@/lib/constants'
import type { AppLocale } from '@/lib/site-language'

interface Props {
  gameId: string
  isPublic: boolean
  targetAge: number | null
  locale?: AppLocale
}

export default function TogglePublicButton({ gameId, isPublic, targetAge, locale = 'en' }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const copy = locale === 'he' ? {
    updateError: 'לא ניתן לעדכן את נראות המשחק', ageError: `בחרו גיל בין ${MIN_RECOMMENDED_AGE} ל-${MAX_RECOMMENDED_AGE}, או השאירו את השדה ריק.`,
    public: '🔓 ציבורי', private: '🔒 פרטי', title: 'לפרסם את המשחק?',
    description: 'לאיזה גיל המשחק מתאים? השדה אינו חובה ועוזר להורים למצוא משחק מתאים.',
    recommendedAge: 'גיל מומלץ', optional: '(לא חובה)', example: 'לדוגמה 9', ages: `גילים ${MIN_RECOMMENDED_AGE}–${MAX_RECOMMENDED_AGE}`,
    cancel: 'ביטול', publishing: 'מפרסמים…', publish: 'פרסום',
  } : {
    updateError: 'Could not update game visibility', ageError: `Choose an age from ${MIN_RECOMMENDED_AGE} to ${MAX_RECOMMENDED_AGE}, or leave it blank.`,
    public: '🔓 Public', private: '🔒 Private', title: 'Publish this game?',
    description: 'What age is this game best for? This is optional and helps parents find a good match.',
    recommendedAge: 'Recommended age', optional: '(optional)', example: 'e.g. 9', ages: `Ages ${MIN_RECOMMENDED_AGE}–${MAX_RECOMMENDED_AGE}`,
    cancel: 'Cancel', publishing: 'Publishing…', publish: 'Publish',
  }
  const [loading, setLoading] = useState(false)
  const [currentState, setCurrentState] = useState(isPublic)
  const [currentAge, setCurrentAge] = useState<number | null>(targetAge)
  const [ageInput, setAgeInput] = useState(targetAge?.toString() ?? '')
  const [showPublishDialog, setShowPublishDialog] = useState(false)
  const [error, setError] = useState('')
  const router = useRouter()

  useEffect(() => {
    if (!showPublishDialog) return
    // A native modal supplies focus containment, an inert background, Escape/back dismissal, and focus return without a custom focus trap.
    if (!dialogRef.current?.open) dialogRef.current?.showModal()
  }, [showPublishDialog])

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
      if (!response.ok) throw new Error(data.error || copy.updateError)

      setCurrentState(data.isPublic)
      setCurrentAge(data.targetAge)
      setAgeInput(data.targetAge?.toString() ?? '')
      setShowPublishDialog(false)
      router.refresh()
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : copy.updateError)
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
      setError(copy.ageError)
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
        {loading ? '...' : currentState ? copy.public : copy.private}
      </button>

      {/* closedby="any" preserves the existing click-outside dismissal as a progressive enhancement while native Escape/back dismissal works across browsers. */}
      {showPublishDialog && (
        <dialog
          ref={dialogRef}
          aria-labelledby={`publish-title-${gameId}`}
          closedby={loading ? 'none' : 'any'}
          onCancel={event => {
            if (loading) event.preventDefault()
          }}
          onClose={() => setShowPublishDialog(false)}
          className="m-auto w-[calc(100%-2rem)] max-w-sm rounded-2xl bg-transparent p-0 shadow-2xl backdrop:bg-gray-950/45"
        >
          <div
            className="rounded-2xl bg-white p-6"
          >
            <h2 id={`publish-title-${gameId}`} className="text-xl font-bold text-gray-800">
              {copy.title}
            </h2>
            <p className="mt-2 text-sm text-gray-500">
              {copy.description}
            </p>

            <label className="mt-5 block text-sm font-semibold text-gray-700" htmlFor={`publish-age-${gameId}`}>
              {copy.recommendedAge} <span className="font-normal text-gray-400">{copy.optional}</span>
            </label>
            <input
              id={`publish-age-${gameId}`}
              type="number"
              inputMode="numeric"
              min={MIN_RECOMMENDED_AGE}
              max={MAX_RECOMMENDED_AGE}
              value={ageInput}
              onChange={event => setAgeInput(event.target.value)}
              placeholder={copy.example}
              className="mt-2 w-full rounded-xl border border-gray-200 px-4 py-3 text-gray-800 focus:border-transparent focus:outline-none focus:ring-2 focus:ring-green-500"
              autoFocus
            />
            <p className="mt-1 text-xs text-gray-400">{copy.ages}</p>

            {error && <p className="mt-3 text-sm text-red-600">{error}</p>}

            <div className="mt-6 flex gap-3">
              <button
                type="button"
                onClick={() => dialogRef.current?.close()}
                disabled={loading}
                className="flex-1 rounded-xl bg-gray-100 px-4 py-3 font-semibold text-gray-700 hover:bg-gray-200 disabled:opacity-50"
              >
                {copy.cancel}
              </button>
              <button
                type="button"
                onClick={handlePublish}
                disabled={loading}
                className="flex-1 rounded-xl bg-green-600 px-4 py-3 font-semibold text-white hover:bg-green-700 disabled:bg-green-300"
              >
                {loading ? copy.publishing : copy.publish}
              </button>
            </div>
          </div>
        </dialog>
      )}
    </>
  )
}
