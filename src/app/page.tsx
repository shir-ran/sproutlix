import Image from 'next/image'
import Link from 'next/link'
import { sampleGameCards } from '@/lib/sample-games'

export default function HomePage() {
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
            <Link href="/login" className="rounded-xl border-2 border-green-600 bg-white px-5 py-2.5 text-base font-bold text-green-700 shadow-sm transition hover:bg-green-50">
              Sign in
            </Link>
          </nav>
        </header>

        <section className="py-12 lg:py-20">
          <div className="w-full">
            <p className="mb-4 inline-flex rounded-full bg-green-100 px-4 py-2 text-sm font-bold text-green-800">
              Personalised English practice in minutes
            </p>
            <h1 className="max-w-5xl text-4xl font-black leading-tight tracking-tight text-gray-900 sm:text-6xl">
              Turn your child&apos;s English homework into a game they&apos;ll want to play.
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-gray-600">
              Upload a photo or file—or type a few words. Sproutlix turns your child&apos;s learning material into a personalised game at their level, ready to play and share on any device.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href="/login?mode=signup" className="rounded-xl bg-green-600 px-6 py-3 font-bold text-white shadow-md transition hover:bg-green-700">
                Create your first game free
              </Link>
              <Link href="#sample-games" className="rounded-xl border-2 border-green-600 bg-white px-6 py-3 font-bold text-green-700 transition hover:bg-green-50">
                Play a sample
              </Link>
              <Link href="#photo-to-game" className="px-3 py-3 font-bold text-gray-600 transition hover:text-green-700 hover:underline">
                See how it works ↓
              </Link>
            </div>
            <p className="mt-4 text-sm font-semibold text-gray-500">
              Free to start · Your first 10 games are free · Children play without an account
            </p>
            <div className="mt-7 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {[
                ['Start with their real material', 'Upload a photo or file, paste a list, or begin with just three words or sentences.'],
                ['Made for your child', 'Choose the language, game type and length. Personalise the instructions and feedback.'],
                ['Ready in minutes', 'Sproutlix uses AI to build a complete activity from the material you provide.'],
                ['Share with one link', 'Children can play on a phone, tablet or computer—without creating an account.'],
              ].map(([title, description]) => (
                <div key={title} className="rounded-2xl border border-green-100 bg-white/80 p-4 shadow-sm">
                  <p className="font-bold text-green-800">{title}</p>
                  <p className="mt-1 text-sm leading-5 text-gray-500">{description}</p>
                </div>
              ))}
            </div>
          </div>

        </section>

        <section id="photo-to-game" aria-labelledby="photo-to-game-heading" className="scroll-mt-6 py-16">
          <div className="mx-auto max-w-3xl text-center">
            <p className="text-sm font-bold uppercase tracking-[0.2em] text-green-700">See how it works</p>
            <h2 id="photo-to-game-heading" className="mt-2 text-3xl font-black text-gray-900 sm:text-4xl">
              From a classroom photo to a playable game in minutes
            </h2>
            <p className="mt-4 text-lg leading-8 text-gray-600">
              Use the material your child already has. Sproutlix takes care of turning it into an activity.
            </p>
          </div>

          <div className="mt-10 grid gap-6 lg:grid-cols-3">
            <ProductStep
              number="1"
              title="Upload the material"
              description="Take a photo, upload a file, paste a list, or enter a few examples."
              imageSrc="/product-demo/01-source-list-safe.webp"
              imageAlt="A classroom whiteboard with an English dictation list and Hebrew translations"
              imagePosition="object-cover"
            />
            <ProductStep
              number="2"
              title="Choose the practice"
              description="Select the game type, language, length and instructions."
              imageSrc="/product-demo/02-create-screen.webp"
              imageAlt="Sproutlix game creator showing an eleven-word list and vocabulary quiz settings"
              imagePosition="object-contain"
            />
            <ProductStep
              number="3"
              title="Review and share"
              description="Check the game, then send one link. Your child can start playing immediately."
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
                <p className="text-sm font-bold uppercase tracking-[0.2em] text-green-700">Real product, real workflow</p>
                <h3 className="mt-2 text-2xl font-black text-gray-900 sm:text-3xl">Watch a classroom list become a game</h3>
                <p className="mt-4 text-base leading-7 text-gray-600">
                  See how Sproutlix turns the vocabulary list above into a ready-to-share quiz.
                </p>
                <Link href="#sample-games" className="mt-6 inline-flex rounded-xl bg-green-600 px-5 py-3 font-bold text-white shadow-md transition hover:bg-green-700">
                  Try a real game →
                </Link>
              </div>
            </div>
          </div>
        </section>

        <section id="sample-games" aria-labelledby="sample-games-heading" className="rounded-3xl bg-gray-900 px-5 py-10 text-white shadow-xl sm:px-10">
          <div className="mx-auto max-w-3xl text-center">
            <p className="text-sm font-bold uppercase tracking-[0.2em] text-green-300">Try before you sign up</p>
            <h2 id="sample-games-heading" className="mt-2 text-3xl font-black">Play the same games your child will use</h2>
            <p className="mt-3 text-gray-300">Try four short games made with Sproutlix. No account needed.</p>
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

        <section className="py-12 text-center sm:py-16">
          <div className="rounded-3xl border border-green-200 bg-green-100 px-5 py-10 sm:px-10">
            <h2 className="text-3xl font-black text-gray-900">Ready to turn this week&apos;s homework into a game?</h2>
            <p className="mx-auto mt-3 max-w-2xl text-base leading-7 text-gray-600">
              Create a personalised practice game in minutes. Your first 10 games are free.
            </p>
            <Link href="/login?mode=signup" className="mt-6 inline-flex rounded-xl bg-green-600 px-6 py-3 font-bold text-white shadow-md transition hover:bg-green-700">
              Create your first game free
            </Link>
          </div>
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
