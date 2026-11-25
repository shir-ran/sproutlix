'use client'

import { useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import type { AppLocale } from '@/lib/site-language'

const COPY = {
  en: {
    button: 'Delete account',
    title: 'Permanently delete your account?',
    description: 'This will permanently delete your account, personal data, private games, and practice sessions. This cannot be undone or restored.',
    publicGames: 'Games you made public will remain available, but they will no longer be connected to you.',
    acknowledgement: 'I understand that my account, data, and private games cannot be restored.',
    cancel: 'Cancel',
    confirm: 'Delete my account',
    deleting: 'Deleting account…',
    error: 'We could not delete your account. Please try again.',
  },
  he: {
    button: 'מחיקת החשבון',
    title: 'למחוק את החשבון לצמיתות?',
    description: 'הפעולה תמחק לצמיתות את החשבון, המידע האישי, המשחקים הפרטיים ותרגולי המשחקים. לא ניתן לבטל את הפעולה או לשחזר את המידע.',
    publicGames: 'משחקים שהפכת לציבוריים יישארו זמינים, אך לא יהיו מקושרים אליך יותר.',
    acknowledgement: 'ברור לי שלא ניתן לשחזר את החשבון, המידע והמשחקים הפרטיים שלי.',
    cancel: 'ביטול',
    confirm: 'מחיקת החשבון שלי',
    deleting: 'החשבון נמחק…',
    error: 'לא הצלחנו למחוק את החשבון. אפשר לנסות שוב.',
  },
} as const

export default function DeleteAccountButton({ locale }: { locale: AppLocale }) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const router = useRouter()
  const copy = COPY[locale]
  const [acknowledged, setAcknowledged] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return

    const handleClose = () => {
      setAcknowledged(false)
      setError('')
    }

    dialog.addEventListener('close', handleClose)
    return () => dialog.removeEventListener('close', handleClose)
  }, [])

  function openDialog() {
    dialogRef.current?.showModal()
  }

  function closeDialog() {
    if (!deleting) dialogRef.current?.close()
  }

  async function deleteAccount() {
    if (!acknowledged || deleting) return

    setDeleting(true)
    setError('')

    try {
      const response = await fetch('/api/account', { method: 'DELETE' })
      if (!response.ok) throw new Error('Account deletion failed')

      // The database transaction has already removed the auth user. Clear the
      // browser's now-invalid session before returning to the public site.
      const supabase = createClient()
      await supabase.auth.signOut({ scope: 'local' })
      router.replace(`/?lang=${locale}`)
      router.refresh()
    } catch {
      setError(copy.error)
      setDeleting(false)
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={openDialog}
        className="rounded-xl border border-red-300 bg-white px-4 py-2.5 text-sm font-semibold text-red-700 transition-colors hover:bg-red-100"
      >
        {copy.button}
      </button>

      <dialog
        ref={dialogRef}
        aria-labelledby="delete-account-title"
        aria-describedby="delete-account-description"
        onCancel={(event) => {
          if (deleting) event.preventDefault()
        }}
        className="m-auto w-[min(92vw,32rem)] rounded-2xl border-0 bg-white p-0 text-gray-900 shadow-2xl backdrop:bg-gray-950/60"
      >
        <div className="p-6 sm:p-7">
          <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-full bg-red-100 text-2xl" aria-hidden="true">
            ⚠️
          </div>
          <h2 id="delete-account-title" className="text-xl font-bold text-gray-900">
            {copy.title}
          </h2>
          <p id="delete-account-description" className="mt-3 text-sm leading-6 text-gray-600">
            {copy.description}
          </p>
          <p className="mt-3 rounded-xl bg-amber-50 p-3 text-sm leading-6 text-amber-900">
            {copy.publicGames}
          </p>

          <label className="mt-5 flex cursor-pointer items-start gap-3 rounded-xl border border-gray-200 p-4 text-sm font-medium leading-5 text-gray-700">
            <input
              type="checkbox"
              checked={acknowledged}
              onChange={(event) => setAcknowledged(event.target.checked)}
              disabled={deleting}
              className="mt-0.5 h-4 w-4 shrink-0 accent-red-600"
            />
            <span>{copy.acknowledgement}</span>
          </label>

          {error && (
            <p role="alert" className="mt-4 text-sm font-medium text-red-700">
              {error}
            </p>
          )}

          <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={closeDialog}
              disabled={deleting}
              className="rounded-xl border border-gray-300 px-4 py-2.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 disabled:opacity-50"
            >
              {copy.cancel}
            </button>
            <button
              type="button"
              onClick={deleteAccount}
              disabled={!acknowledged || deleting}
              className="rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {deleting ? copy.deleting : copy.confirm}
            </button>
          </div>
        </div>
      </dialog>
    </>
  )
}
