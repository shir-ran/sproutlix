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
    <main className="min-h-screen bg-gradient-to-b from-green-50 via-white to-emerald-50 text-gray-800">
      <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <p className="text-3xl font-black tracking-tight text-green-700">🌱 Sproutlix</p>
          <nav aria-label="Sproutlix information" className="flex gap-3">
            <Link href="/guide?lang=en" className="rounded-xl border-2 border-green-600 bg-white px-5 py-2.5 text-base font-bold text-green-700 shadow-sm transition hover:bg-green-50">
              Parent guide
            </Link>
            <Link href="/about?lang=en" className="rounded-xl border-2 border-green-600 bg-green-600 px-5 py-2.5 text-base font-bold text-white shadow-sm transition hover:bg-green-700">
              About Sproutlix
            </Link>
          </nav>
        </header>

        <section className="grid items-center gap-10 py-12 lg:grid-cols-[1.15fr_0.85fr] lg:py-20">
          <div>
            <p className="mb-4 inline-flex rounded-full bg-green-100 px-4 py-2 text-sm font-bold text-green-800">
              Personal English practice, ready in under a minute
            </p>
            <h1 className="max-w-3xl text-4xl font-black leading-tight tracking-tight text-gray-900 sm:text-6xl">
              Turn the words your child needs to learn into a game they want to play.
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-gray-600">
              Add a vocabulary list or sample grammar questions, choose a game style, and let Sproutlix build a playful practice session. Share one link—children never need an account.
            </p>
            <div className="mt-7 grid max-w-2xl gap-3 sm:grid-cols-3">
              {[
                ['4 game types', 'Scramble, match, quiz, or fill the blank'],
                ['Made for your child', 'Choose language, length, and content'],
                ['Easy to share', 'One link works on phone, tablet, or computer'],
              ].map(([title, description]) => (
                <div key={title} className="rounded-2xl border border-green-100 bg-white/80 p-4 shadow-sm">
                  <p className="font-bold text-green-800">{title}</p>
                  <p className="mt-1 text-sm leading-5 text-gray-500">{description}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-3xl border border-white bg-white p-6 shadow-2xl shadow-green-900/10 sm:p-8">
            <p className="text-center text-xl font-bold text-gray-800">
              {mode === 'signin' ? 'Welcome back' : 'Create your free account'}
            </p>
            <p className="mt-1 text-center text-sm text-gray-500">The account is for the parent creating games.</p>

            <button onClick={handleGoogleLogin} className="mt-6 flex w-full items-center justify-center gap-3 rounded-xl border border-gray-300 bg-white px-6 py-3 font-medium text-gray-700 transition hover:bg-gray-50 hover:shadow-md">
              <svg className="h-5 w-5" viewBox="0 0 24 24" aria-hidden="true">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"/>
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 0 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
              </svg>
              Continue with Google
            </button>

            <div className="my-5 flex items-center gap-3"><div className="h-px flex-1 bg-gray-200"/><span className="text-sm text-gray-400">or</span><div className="h-px flex-1 bg-gray-200"/></div>

            <form onSubmit={handleEmailSubmit} className="space-y-3">
              <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="Email address" required className="w-full rounded-xl border border-gray-200 px-4 py-3 text-gray-800 placeholder-gray-400 transition focus:border-transparent focus:outline-none focus:ring-2 focus:ring-green-500" />
              <input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Password" required minLength={6} className="w-full rounded-xl border border-gray-200 px-4 py-3 text-gray-800 placeholder-gray-400 transition focus:border-transparent focus:outline-none focus:ring-2 focus:ring-green-500" />
              {error && <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-left text-sm text-red-600">{error}</div>}
              {successMessage && <div className="rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-left text-sm text-green-700">{successMessage}</div>}
              <button type="submit" disabled={isLoading} className="w-full rounded-xl bg-green-600 py-3 font-semibold text-white transition hover:bg-green-700 disabled:bg-green-300">
                {isLoading ? 'Please wait...' : mode === 'signin' ? 'Sign In' : 'Create Account'}
              </button>
            </form>

            <p className="mt-5 text-center text-sm text-gray-500">
              {mode === 'signin' ? <>Don&apos;t have an account? <button onClick={() => { setMode('signup'); setError('') }} className="font-semibold text-green-600 hover:underline">Sign up free</button></> : <>Already have an account? <button onClick={() => { setMode('signin'); setError('') }} className="font-semibold text-green-600 hover:underline">Sign in</button></>}
            </p>
          </div>
        </section>

        <section aria-labelledby="preview-heading" className="rounded-3xl bg-gray-900 px-5 py-10 text-white shadow-xl sm:px-10">
          <div className="mx-auto max-w-3xl text-center">
            <p className="text-sm font-bold uppercase tracking-[0.2em] text-green-300">A peek inside</p>
            <h2 id="preview-heading" className="mt-2 text-3xl font-black">Four ways to make practice feel like play</h2>
            <p className="mt-3 text-gray-300">These illustrated previews show the kinds of activities Sproutlix creates from your own learning material.</p>
          </div>
          <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <GamePreview emoji="🔤" title="Word Scramble" color="bg-amber-100 text-amber-900"><div className="flex justify-center gap-1.5 text-lg font-black"><span className="rounded-lg bg-white px-2 py-1">P</span><span className="rounded-lg bg-white px-2 py-1">A</span><span className="rounded-lg bg-white px-2 py-1">P</span><span className="rounded-lg bg-white px-2 py-1">L</span><span className="rounded-lg bg-white px-2 py-1">E</span></div></GamePreview>
            <GamePreview emoji="🃏" title="Matching Cards" color="bg-sky-100 text-sky-900"><div className="grid grid-cols-2 gap-2 text-center font-bold"><span className="rounded-lg bg-white p-2">dog</span><span className="rounded-lg bg-white p-2">כלב</span><span className="rounded-lg bg-white p-2">cat</span><span className="rounded-lg bg-white p-2">חתול</span></div></GamePreview>
            <GamePreview emoji="❓" title="Quick Quiz" color="bg-purple-100 text-purple-900"><p className="mb-2 text-sm font-bold">What does “happy” mean?</p><div className="space-y-1.5 text-sm"><p className="rounded-lg bg-white p-2">שמח</p><p className="rounded-lg bg-white/60 p-2">עייף</p></div></GamePreview>
            <GamePreview emoji="📝" title="Fill the Blank" color="bg-emerald-100 text-emerald-900"><p className="rounded-xl bg-white p-3 text-center font-bold">The bird ___ in the sky.</p><div className="mt-2 flex justify-center gap-2 text-xs font-bold"><span className="rounded-full bg-white px-3 py-1">flies</span><span className="rounded-full bg-white/60 px-3 py-1">eats</span></div></GamePreview>
          </div>
        </section>

        <section className="py-16 text-center">
          <h2 className="text-3xl font-black text-gray-900">From homework list to playable link</h2>
          <div className="mx-auto mt-8 grid max-w-4xl gap-4 text-left md:grid-cols-3">
            {[
              ['1', 'Add the material', 'Paste words, type sentences, or import a vocabulary file.'],
              ['2', 'Choose the experience', 'Pick the game type, translation language, and number of questions.'],
              ['3', 'Review and share', 'Try the game yourself, edit anything you like, then send the link.'],
            ].map(([number, title, description]) => (
              <div key={number} className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-green-600 text-lg font-black text-white">{number}</span>
                <h3 className="mt-4 text-lg font-bold">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-gray-500">{description}</p>
              </div>
            ))}
          </div>
          <p className="mt-8 text-sm font-medium text-gray-500">Parents create and manage games · Children play without an account</p>
        </section>
      </div>
    </main>
  )
}

function GamePreview({ emoji, title, color, children }: { emoji: string; title: string; color: string; children: React.ReactNode }) {
  return (
    <article className={`min-h-56 rounded-2xl p-5 ${color}`}>
      <p className="text-3xl" aria-hidden="true">{emoji}</p>
      <h3 className="mt-2 text-lg font-black">{title}</h3>
      <div className="mt-5">{children}</div>
    </article>
  )
}
