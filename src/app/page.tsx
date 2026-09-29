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
              Personal English practice, ready in a minute
            </p>
            <h1 className="max-w-5xl text-4xl font-black leading-tight tracking-tight text-gray-900 sm:text-6xl">
              Turn the words your child needs to learn into a game they want to play.
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-gray-600">
              Add a vocabulary list or sample grammar questions, choose a game style, and let Sproutlix build a playful practice session. Share one link—children never need an account.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href="#sample-games" className="rounded-xl bg-green-600 px-6 py-3 font-bold text-white shadow-md transition hover:bg-green-700">
                Play a sample game
              </Link>
              <Link href="/login?mode=signup" className="rounded-xl border-2 border-green-600 bg-white px-6 py-3 font-bold text-green-700 transition hover:bg-green-50">
                Make your own
              </Link>
              <Link href="#photo-to-game" className="rounded-xl border-2 border-gray-200 bg-white px-6 py-3 font-bold text-gray-700 transition hover:border-green-300 hover:text-green-700">
                See how it&apos;s done
              </Link>
            </div>
            <div className="mt-7 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {[
                ['4 game types', 'Scrambled words, matching cards, 4 options quiz, or fill the blank questions'],
                ['Made for your child', 'Choose language, length, and content and customize instructions and messages'],
                ['Easy to share', 'One link works on phone, tablet, or computer and can be sent to anyone without an account'],
                ['Easy and fast to create', 'Use a photo or a file, type in a list, or type just 3 words/sentences and let AI complete the rest for you'],
                ['Use publicly shared games for free', 'you can search the public games for games matching your requirement']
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
