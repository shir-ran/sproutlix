'use client'

import { use, useState } from 'react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import { sampleGameCards } from '@/lib/sample-games'

export default function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ mode?: string }>
}) {
  const params = use(searchParams)
  const supabase = createClient()
  const router = useRouter()

  // Controls whether the form is in sign-in or sign-up mode
  const [mode, setMode] = useState<'signin' | 'signup'>(params.mode === 'signup' ? 'signup' : 'signin')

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
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href="/try/animal-word-scramble" className="rounded-xl bg-green-600 px-6 py-3 font-bold text-white shadow-md transition hover:bg-green-700">
                Play a sample game
              </Link>
              <Link href="#signup" className="rounded-xl border-2 border-green-600 bg-white px-6 py-3 font-bold text-green-700 transition hover:bg-green-50">
                Make your own
              </Link>
            </div>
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

          <div id="signup" className="scroll-mt-6 rounded-3xl border border-white bg-white p-6 shadow-2xl shadow-green-900/10 sm:p-8">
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

        <section aria-labelledby="photo-to-game-heading" className="py-16">
          <div className="mx-auto max-w-3xl text-center">
            <p className="text-sm font-bold uppercase tracking-[0.2em] text-green-700">A real Sproutlix game</p>
            <h2 id="photo-to-game-heading" className="mt-2 text-3xl font-black text-gray-900 sm:text-4xl">
              From the classroom board to a game they can play
            </h2>
            <p className="mt-4 text-lg leading-8 text-gray-600">
              Start with the exact material your child needs to practise. Sproutlix turns it into a personal game you can share in minutes.
            </p>
          </div>

          <div className="mt-10 grid gap-6 lg:grid-cols-3">
            <ProductStep
              number="1"
              title="Capture the learning list"
              description="Use a photo or file from class—no need to type every word again."
              imageSrc="/product-demo/01-source-list-safe.webp"
              imageAlt="A classroom whiteboard with an English dictation list and Hebrew translations"
              imagePosition="object-cover"
            />
            <ProductStep
              number="2"
              title="Choose the game"
              description="Review the detected words, choose a game type and set the translation language."
              imageSrc="/product-demo/02-create-screen.webp"
              imageAlt="Sproutlix game creator showing an eleven-word list and vocabulary quiz settings"
              imagePosition="object-contain"
            />
            <ProductStep
              number="3"
              title="Share and play"
              description="Send one link. Your child plays on a phone, tablet or computer—without an account."
              imageSrc="/product-demo/03-gameplay.webp"
              imageAlt="A child answering a Sproutlix vocabulary quiz on a tablet"
              imagePosition="object-cover"
            />
          </div>

          <div className="mt-8 overflow-hidden rounded-3xl border border-green-100 bg-white shadow-xl shadow-green-900/10">
            <div className="grid items-center gap-8 p-5 sm:p-8 md:grid-cols-[0.8fr_1.2fr] lg:px-12">
              <div className="mx-auto w-full max-w-64 overflow-hidden rounded-[2rem] border-8 border-gray-900 bg-gray-900 shadow-2xl">
                <video
                  className="aspect-[3/5] w-full object-cover"
                  controls
                  muted
                  playsInline
                  preload="metadata"
                  poster="/product-demo/sproutlix-demo-poster.webp"
                >
                  <source src="/product-demo/sproutlix-demo.mp4" type="video/mp4" />
                  Your browser does not support embedded video.
                </video>
              </div>
              <div>
                <p className="text-sm font-bold uppercase tracking-[0.2em] text-green-700">See it in action</p>
                <h3 className="mt-2 text-2xl font-black text-gray-900 sm:text-3xl">A real list becomes a real game</h3>
                <p className="mt-4 text-base leading-7 text-gray-600">
                  This is the complete experience using the list above—from reviewing the imported words to creating a shareable activity.
                </p>
                <Link href="/try/nature-quick-quiz" className="mt-6 inline-flex rounded-xl bg-green-600 px-5 py-3 font-bold text-white shadow-md transition hover:bg-green-700">
                  Now try a game yourself →
                </Link>
              </div>
            </div>
          </div>
        </section>

        <section id="sample-games" aria-labelledby="sample-games-heading" className="rounded-3xl bg-gray-900 px-5 py-10 text-white shadow-xl sm:px-10">
          <div className="mx-auto max-w-3xl text-center">
            <p className="text-sm font-bold uppercase tracking-[0.2em] text-green-300">No signup needed</p>
            <h2 id="sample-games-heading" className="mt-2 text-3xl font-black">Don&apos;t just look—play a real game</h2>
            <p className="mt-3 text-gray-300">Each short sample uses the same game experience your child will get from a list you provide.</p>
          </div>
          <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {sampleGameCards.map((game) => (
              <article key={game.slug} className="flex min-h-60 flex-col rounded-2xl bg-white p-5 text-gray-900">
                <p className="text-4xl" aria-hidden="true">{game.emoji}</p>
                <h3 className="mt-3 text-lg font-black">{game.label}</h3>
                <p className="mt-2 flex-1 text-sm leading-6 text-gray-500">{game.description}</p>
                <Link href={`/try/${game.slug}`} className="mt-5 rounded-xl bg-green-600 px-4 py-3 text-center font-bold text-white transition hover:bg-green-700">
                  Play this game →
                </Link>
              </article>
            ))}
          </div>
        </section>

        <section className="py-12 text-center">
          <p className="mt-8 text-sm font-medium text-gray-500">Parents create and manage games · Children play without an account</p>
        </section>
      </div>
    </main>
  )
}

function ProductStep({
  number,
  title,
  description,
  imageSrc,
  imageAlt,
  imagePosition,
}: {
  number: string
  title: string
  description: string
  imageSrc: string
  imageAlt: string
  imagePosition: 'object-cover' | 'object-contain'
}) {
  return (
    <article className="overflow-hidden rounded-3xl border border-gray-100 bg-white shadow-lg shadow-gray-900/5">
      <div className="relative aspect-[4/3] overflow-hidden bg-gray-100">
        <Image
          src={imageSrc}
          alt={imageAlt}
          fill
          sizes="(min-width: 1024px) 33vw, 100vw"
          className={imagePosition}
        />
      </div>
      <div className="p-6">
        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-green-600 text-lg font-black text-white">{number}</span>
        <h3 className="mt-4 text-xl font-black text-gray-900">{title}</h3>
        <p className="mt-2 text-sm leading-6 text-gray-500">{description}</p>
      </div>
    </article>
  )
}
