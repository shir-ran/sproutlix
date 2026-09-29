'use client'

import { use, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import { FREE_GAME_LIMIT } from '@/lib/constants'

export default function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ mode?: string }>
}) {
  const params = use(searchParams)
  const router = useRouter()
  const supabase = createClient()
  const [mode, setMode] = useState<'signin' | 'signup'>(params.mode === 'signup' ? 'signup' : 'signin')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const [successMessage, setSuccessMessage] = useState('')

  async function handleGoogleLogin() {
    setError('')
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: `${window.location.origin}/auth/callback` },
    })
    if (error) setError(error.message)
  }

  async function handleEmailSubmit(e: React.SubmitEvent<HTMLFormElement>) {
    e.preventDefault()
    setIsLoading(true)
    setError('')
    setSuccessMessage('')

    if (mode === 'signin') {
      const { error } = await supabase.auth.signInWithPassword({ email, password })
      if (error) setError(error.message)
      else router.push('/dashboard')
    } else {
      const { error } = await supabase.auth.signUp({ email, password })
      if (error) {
        setError(error.message)
      } else {
        setSuccessMessage('Account created! Redirecting...')
        setTimeout(() => router.push('/dashboard'), 1500)
      }
    }

    setIsLoading(false)
  }

  function switchMode(nextMode: 'signin' | 'signup') {
    setMode(nextMode)
    setError('')
    setSuccessMessage('')
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-green-50 via-white to-emerald-100 px-4 py-8 text-gray-800 sm:py-12">
      <div className="mx-auto w-full max-w-md">
        <Link href="/" className="inline-flex items-center gap-2 font-bold text-green-700 transition hover:text-green-800">
          ← Back to Sproutlix
        </Link>

        <div className="mt-8 rounded-3xl border border-white bg-white p-6 shadow-2xl shadow-green-900/10 sm:p-8">
          <p className="text-center text-3xl" aria-hidden="true">🌱</p>
          <h1 className="mt-2 text-center text-2xl font-black text-gray-900">
            {mode === 'signin' ? 'Sign in to Sproutlix' : 'Create your free account'}
          </h1>
          <p className="mt-2 text-center text-sm leading-6 text-gray-500">
            The account is for the adult creating and sharing games.
          </p>

          <div className="mt-5 rounded-2xl border border-green-200 bg-green-50 px-4 py-3 text-center text-sm font-semibold leading-6 text-green-800">
            Signing up is free. Your first {FREE_GAME_LIMIT} games are free to create—no payment details required.
          </div>

          <button type="button" onClick={handleGoogleLogin} className="mt-6 flex w-full items-center justify-center gap-3 rounded-xl border border-gray-300 bg-white px-6 py-3 font-medium text-gray-700 transition hover:bg-gray-50 hover:shadow-md">
            <svg className="h-5 w-5" viewBox="0 0 24 24" aria-hidden="true">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"/>
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 0 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
            </svg>
            Continue with Google
          </button>

          <div className="my-5 flex items-center gap-3"><div className="h-px flex-1 bg-gray-200"/><span className="text-sm text-gray-400">or use email</span><div className="h-px flex-1 bg-gray-200"/></div>

          <form onSubmit={handleEmailSubmit} className="space-y-3">
            <label className="block">
              <span className="sr-only">Email address</span>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email address" autoComplete="email" required className="w-full rounded-xl border border-gray-200 px-4 py-3 text-gray-800 placeholder-gray-400 transition focus:border-transparent focus:outline-none focus:ring-2 focus:ring-green-500" />
            </label>
            <label className="block">
              <span className="sr-only">Password</span>
              <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password" autoComplete={mode === 'signin' ? 'current-password' : 'new-password'} required minLength={6} className="w-full rounded-xl border border-gray-200 px-4 py-3 text-gray-800 placeholder-gray-400 transition focus:border-transparent focus:outline-none focus:ring-2 focus:ring-green-500" />
            </label>
            {error && <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">{error}</div>}
            {successMessage && <div role="status" className="rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">{successMessage}</div>}
            <button type="submit" disabled={isLoading} className="w-full rounded-xl bg-green-600 py-3 font-semibold text-white transition hover:bg-green-700 disabled:bg-green-300">
              {isLoading ? 'Please wait...' : mode === 'signin' ? 'Sign in with email' : 'Create free account'}
            </button>
          </form>

          <p className="mt-5 text-center text-sm text-gray-500">
            {mode === 'signin' ? (
              <>New to Sproutlix? <button type="button" onClick={() => switchMode('signup')} className="font-semibold text-green-700 hover:underline">Create a free account</button></>
            ) : (
              <>Already have an account? <button type="button" onClick={() => switchMode('signin')} className="font-semibold text-green-700 hover:underline">Sign in</button></>
            )}
          </p>
        </div>
      </div>
    </main>
  )
}
