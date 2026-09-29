'use client'

import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import type { AppLocale } from '@/lib/site-language'

export default function SignOutButton({ locale = 'en', label = 'Sign out' }: { locale?: AppLocale; label?: string }) {
  const router = useRouter()

  async function handleSignOut() {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push(`/?lang=${locale}`)
  }

  return (
    <button
      onClick={handleSignOut}
      className="text-sm text-gray-500 hover:text-red-500 transition-colors"
    >
      {label}
    </button>
  )
}
