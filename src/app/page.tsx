'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'

export default function LoginPage() {
  const supabase = createClient()
  const router = useRouter()

  // Controls whether the form is in sign-in or sign-up mode
  const [mode, setMode] = useState<'signin' | 'signup'>('signin')

  // Form field values
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  // UI state
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const [successMessage, setSuccessMessage] = useState('')

  // ── Google login ──────────────────────────────────────────────
  // triggers the Google OAuth
  // popup, and Supabase handles the redirect back via /auth/callback
  async function handleGoogleLogin() {
    await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
      },
    })
  }

  // ── Email/password submit ─────────────────────────────────────
  // When the user submits the form we call either:
  //   signInWithPassword — for existing users
  //   signUp             — for new users
  // Both are Supabase Auth methods. On success, Supabase sets a
  // session cookie in the browser automatically.
  async function handleEmailSubmit(e: React.SubmitEvent<HTMLFormElement>) {
    e.preventDefault()
    setIsLoading(true)
    setError('')
    setSuccessMessage('')

    if (mode === 'signin') {
      const { error } = await supabase.auth.signInWithPassword({ email, password })
      if (error) {
        setError(error.message)
      } else {
        // Session is set — redirect to dashboard
        router.push('/dashboard')
      }

    } else {
      // Sign up — creates a new user in Supabase Auth
      const { error } = await supabase.auth.signUp({ email, password })
      if (error) {
        setError(error.message)
      } else {
        // TODO - consider activating mail confirmation later
        // If email confirmation is OFF, the user is logged in immediately
        // If it's ON, they get an email first
        setSuccessMessage('Account created! Redirecting...')
        setTimeout(() => router.push('/dashboard'), 1500)
      }
    }

    setIsLoading(false)
  }

  return (
    <main className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-b from-green-50 to-white px-4">
      <div className="max-w-md w-full text-center space-y-8">

        {/* Logo */}
        <div>
          <h1 className="text-5xl font-bold text-green-600 tracking-tight">🌱 Sproutlix</h1>
          <p className="mt-3 text-gray-500 text-lg">
            Create fun English word games for your kids — in seconds.
          </p>
        </div>

        {/* Auth card */}
        <div className="bg-white rounded-2xl shadow-lg p-8 space-y-5">

          {/* Mode title */}
          <p className="text-gray-700 font-semibold text-lg">
            {mode === 'signin' ? 'Sign in to your account' : 'Create a new account'}
          </p>

          {/* Google button */}
          <button
            onClick={handleGoogleLogin}
            className="w-full flex items-center justify-center gap-3 bg-white border border-gray-300 rounded-xl px-6 py-3 text-gray-700 font-medium hover:bg-gray-50 hover:shadow-md transition-all duration-200"
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"/>
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
            </svg>
            Continue with Google
          </button>

          {/* Divider */}
          <div className="flex items-center gap-3">
            <div className="flex-1 h-px bg-gray-200" />
            <span className="text-sm text-gray-400">or</span>
            <div className="flex-1 h-px bg-gray-200" />
          </div>

          {/* Email/password form */}
          <form onSubmit={handleEmailSubmit} className="space-y-3">
            <input
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="Email address"
              required
              className="w-full border border-gray-200 rounded-xl px-4 py-3 text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition"
            />
            <input
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="Password"
              required
              minLength={6}
              className="w-full border border-gray-200 rounded-xl px-4 py-3 text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition"
            />

            {/* Error message */}
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-600 rounded-xl px-4 py-3 text-sm text-left">
                {error}
              </div>
            )}

            {/* Success message */}
            {successMessage && (
              <div className="bg-green-50 border border-green-200 text-green-700 rounded-xl px-4 py-3 text-sm text-left">
                {successMessage}
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-green-600 hover:bg-green-700 disabled:bg-green-300 text-white font-semibold py-3 rounded-xl transition-colors"
            >
              {isLoading
                ? 'Please wait...'
                : mode === 'signin' ? 'Sign In' : 'Create Account'}
            </button>
          </form>

          {/* Toggle between sign in and sign up */}
          <p className="text-sm text-gray-500">
            {mode === 'signin' ? (
              <>
                Don&apos;t have an account?{' '}
                <button
                  onClick={() => { setMode('signup'); setError('') }}
                  className="text-green-600 font-semibold hover:underline"
                >
                  Sign up free
                </button>
              </>
            ) : (
              <>
                Already have an account?{' '}
                <button
                  onClick={() => { setMode('signin'); setError('') }}
                  className="text-green-600 font-semibold hover:underline"
                >
                  Sign in
                </button>
              </>
            )}
          </p>
        </div>

        <div className="space-y-3 text-sm text-gray-400">
          <p>For parents creating games · Kids play without an account</p>
          <nav aria-label="Sproutlix information" className="flex justify-center gap-4">
            <Link href="/guide?lang=en" className="text-green-700 hover:underline">Parent guide</Link>
            <Link href="/about?lang=en" className="text-green-700 hover:underline">About</Link>
          </nav>
        </div>
      </div>
    </main>
  )
}
