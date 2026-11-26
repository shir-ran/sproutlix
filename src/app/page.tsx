import Image from 'next/image'
import Link from 'next/link'
import LocaleToggle from '@/components/LocaleToggle'
import WhatsAppSupportLink from '@/components/WhatsAppSupportLink'
import { landingCopy } from '@/lib/landing-copy'
import { sampleGameCards } from '@/lib/sample-games'
import { getAppLocale, getDirection } from '@/lib/site-language'
import type { Metadata } from 'next'
import { absoluteUrl } from '@/lib/site-url'
import { getWhatsAppSupportHref } from '@/lib/whatsapp-support'

const HOME_METADATA = {
  en: {
    title: 'English, French, Spanish and Korean games for kids | Sproutlix',
    description: 'Turn English, French, Spanish or Korean learning material into personalised games with built-in text-to-speech. Children play without an account.',
  },
  he: {
    title: 'משחקי אנגלית, צרפתית, ספרדית וקוריאנית לילדים | Sproutlix',
    description: 'הופכים חומר לימוד באנגלית, צרפתית, ספרדית או קוריאנית למשחקים אישיים עם הקראת מילים בקול. הילדים משחקים ללא הרשמה.',
  },
} as const

export async function generateMetadata({ searchParams }: { searchParams: Promise<{ lang?: string }> }): Promise<Metadata> {
  const locale = getAppLocale((await searchParams).lang)
  const copy = HOME_METADATA[locale]
  const canonical = locale === 'he' ? '/?lang=he' : '/?lang=en'

  return {
    title: { absolute: copy.title },
    description: copy.description,
    alternates: {
      canonical,
      languages: {
        en: absoluteUrl('/?lang=en'),
        he: absoluteUrl('/?lang=he'),
        'x-default': absoluteUrl('/?lang=en'),
      },
    },
    openGraph: {
      type: 'website',
      url: canonical,
      siteName: 'Sproutlix',
      locale: locale === 'he' ? 'he_IL' : 'en_US',
      alternateLocale: locale === 'he' ? ['en_US'] : ['he_IL'],
      title: copy.title,
      description: copy.description,
      images: [{ url: '/social/sproutlix-facebook-post.png', width: 1200, height: 630, alt: copy.title }],
    },
    twitter: {
      card: 'summary_large_image',
      title: copy.title,
      description: copy.description,
      images: ['/social/sproutlix-facebook-post.png'],
    },
  }
}

export default async function HomePage({ searchParams }: { searchParams: Promise<{ lang?: string }> }) {
  const locale = getAppLocale((await searchParams).lang)
  const copy = landingCopy[locale]
  const structuredData = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': `${absoluteUrl('/')}#organization`,
        name: 'Sproutlix',
        url: absoluteUrl('/'),
        founder: { '@type': 'Person', name: "Shir-Ran Sha'ashua" },
      },
      {
        '@type': 'WebApplication',
        '@id': `${absoluteUrl('/')}#application`,
        name: 'Sproutlix',
        url: absoluteUrl(locale === 'he' ? '/?lang=he' : '/?lang=en'),
        description: HOME_METADATA[locale].description,
        applicationCategory: 'EducationalApplication',
        operatingSystem: 'Any',
        inLanguage: locale,
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'ILS' },
        publisher: { '@id': `${absoluteUrl('/')}#organization` },
      },
    ],
  }

  return (
    <main lang={locale} dir={getDirection(locale)} className="min-h-screen bg-gradient-to-b from-green-50 via-white to-emerald-50 text-gray-800">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }} />
      <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <p className="text-3xl font-black tracking-tight text-green-700">🌱 Sproutlix</p>
          <nav aria-label="Sproutlix information" className="flex flex-wrap items-center gap-3">
            <Link href={`/guide?lang=${locale}`} className="rounded-xl border-2 border-green-600 bg-white px-5 py-2.5 text-base font-bold text-green-700 shadow-sm transition hover:bg-green-50">
              {copy.parentGuide}
            </Link>
            <Link href={`/practice-sessions?lang=${locale}`} className="rounded-xl border-2 border-green-600 bg-white px-5 py-2.5 text-base font-bold text-green-700 shadow-sm transition hover:bg-green-50">
              {copy.practiceSessions}
            </Link>
            <Link href={`/about?lang=${locale}`} className="rounded-xl border-2 border-green-600 bg-green-600 px-5 py-2.5 text-base font-bold text-white shadow-sm transition hover:bg-green-700">
              {copy.about}
            </Link>
            <WhatsAppSupportLink href={getWhatsAppSupportHref()} locale={locale}
              className="rounded-xl border-2 border-green-600 bg-white px-5 py-2.5 text-base font-bold text-green-700 shadow-sm transition hover:bg-green-50" />
            <Link href={`/login?lang=${locale}`} className="rounded-xl border-2 border-green-600 bg-white px-5 py-2.5 text-base font-bold text-green-700 shadow-sm transition hover:bg-green-50">
              {copy.signIn}
            </Link>
            <LocaleToggle locale={locale} englishHref="/?lang=en" hebrewHref="/?lang=he" />
          </nav>
        </header>

        <section className="pb-12 pt-8 sm:py-12 lg:py-20">
          <div className="w-full">
            <p className="mb-4 inline-flex rounded-full bg-green-100 px-4 py-2 text-sm font-bold text-green-800">
              {copy.badge}
            </p>
            <h1 className="max-w-5xl text-4xl font-black leading-tight tracking-tight text-gray-900 sm:text-6xl">
              {copy.headline}
            </h1>
            <Link
              href={`/free-play?lang=${locale}`}
              className="mt-6 inline-flex min-h-16 w-full items-center justify-center gap-3 rounded-2xl bg-green-700 px-8 py-4 text-xl font-black text-white shadow-lg shadow-green-800/25 transition hover:bg-green-800 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-green-700 sm:w-auto sm:min-w-64 sm:text-2xl"
            >
              <span aria-hidden="true">🌱</span>
              {locale === 'he' ? 'משחק חופשי' : 'Free Play'}
            </Link>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-gray-600">
              {copy.intro}
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href={`/login?mode=signup&lang=${locale}`} className="rounded-xl border-2 border-green-600 bg-white px-6 py-3 font-bold text-green-700 transition hover:bg-green-50">
                {copy.createFree}
              </Link>
              <Link href="#sample-games" className="rounded-xl border-2 border-green-600 bg-white px-6 py-3 font-bold text-green-700 transition hover:bg-green-50">
                {copy.playSample}
              </Link>
              <Link href="#photo-to-game" className="px-3 py-3 font-bold text-gray-600 transition hover:text-green-700 hover:underline">
                {copy.seeHow}
              </Link>
            </div>
            <p className="mt-4 text-sm font-semibold text-gray-500">
              {copy.trust}
            </p>
            <div className="mt-7 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {copy.benefits.map(([title, description]) => (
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
            <p className="text-sm font-bold uppercase tracking-[0.2em] text-green-700">{copy.howEyebrow}</p>
            <h2 id="photo-to-game-heading" className="mt-2 text-3xl font-black text-gray-900 sm:text-4xl">
              {copy.howTitle}
            </h2>
            <p className="mt-4 text-lg leading-8 text-gray-600">
              {copy.howIntro}
            </p>
          </div>

          <div className="mt-10 grid gap-6 lg:grid-cols-3">
            <ProductStep
              number="1"
              title={copy.steps[0][0]}
              description={copy.steps[0][1]}
              imageSrc="/product-demo/01-source-list-safe.webp"
              imageAlt={locale === 'he' ? 'לוח כיתה עם רשימת הכתבה באנגלית ותרגומים לעברית' : 'A classroom whiteboard with an English dictation list and Hebrew translations'}
              imagePosition="object-cover"
            />
            <ProductStep
              number="2"
              title={copy.steps[1][0]}
              description={copy.steps[1][1]}
              imageSrc="/product-demo/02-create-screen.webp"
              imageAlt={locale === 'he' ? 'יוצר המשחקים של Sproutlix עם רשימת מילים והגדרות חידון' : 'Sproutlix game creator showing an eleven-word list and vocabulary quiz settings'}
              imagePosition="object-contain"
            />
            <ProductStep
              number="3"
              title={copy.steps[2][0]}
              description={copy.steps[2][1]}
              imageSrc="/product-demo/03-gameplay.webp"
              imageAlt={locale === 'he' ? 'ילד עונה על חידון אוצר מילים של Sproutlix בטאבלט' : 'A child answering a Sproutlix vocabulary quiz on a tablet'}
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
                  {locale === 'he' ? 'הדפדפן שלכם אינו תומך בווידאו מוטמע.' : 'Your browser does not support embedded video.'}
                </video>
              </div>
              <div>
                <p className="text-sm font-bold uppercase tracking-[0.2em] text-green-700">{copy.videoEyebrow}</p>
                <h3 className="mt-2 text-2xl font-black text-gray-900 sm:text-3xl">{copy.videoTitle}</h3>
                <p className="mt-4 text-base leading-7 text-gray-600">
                  {copy.videoText}
                </p>
                <Link href="#sample-games" className="mt-6 inline-flex rounded-xl bg-green-600 px-5 py-3 font-bold text-white shadow-md transition hover:bg-green-700">
                  {copy.tryGame}
                </Link>
              </div>
            </div>
          </div>
        </section>

        <section id="sample-games" aria-labelledby="sample-games-heading" className="rounded-3xl bg-gray-900 px-5 py-10 text-white shadow-xl sm:px-10">
          <div className="mx-auto max-w-3xl text-center">
            <p className="text-sm font-bold uppercase tracking-[0.2em] text-green-300">{copy.samplesEyebrow}</p>
            <h2 id="sample-games-heading" className="mt-2 text-3xl font-black">{copy.samplesTitle}</h2>
            <p className="mt-3 text-gray-300">{copy.samplesIntro}</p>
          </div>
          <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {sampleGameCards.map((game, index) => (
              <article key={game.slug} className="flex min-h-60 flex-col rounded-2xl bg-white p-5 text-gray-900">
                <p className="text-4xl" aria-hidden="true">{game.emoji}</p>
                <h3 className="mt-3 text-lg font-black">{copy.sampleCards[index][0]}</h3>
                <p className="mt-2 flex-1 text-sm leading-6 text-gray-500">{copy.sampleCards[index][1]}</p>
                <Link href={`/try/${game.slug}?lang=${locale}`} className="mt-5 rounded-xl bg-green-600 px-4 py-3 text-center font-bold text-white transition hover:bg-green-700">
                  {copy.playThisGame}
                </Link>
              </article>
            ))}
          </div>
        </section>

        <section className="py-12 text-center sm:py-16">
          <div className="rounded-3xl border border-green-200 bg-green-100 px-5 py-10 sm:px-10">
            <h2 className="text-3xl font-black text-gray-900">{copy.closingTitle}</h2>
            <p className="mx-auto mt-3 max-w-2xl text-base leading-7 text-gray-600">
              {copy.closingText}
            </p>
            <Link href={`/login?mode=signup&lang=${locale}`} className="mt-6 inline-flex rounded-xl bg-green-600 px-6 py-3 font-bold text-white shadow-md transition hover:bg-green-700">
              {copy.createFree}
            </Link>
          </div>
          <p className="mt-8 text-sm font-medium text-gray-500">{copy.footer}</p>
          {locale === 'he' && (
            <Link href="/he/english-vocabulary-practice" className="mt-3 inline-block text-sm font-semibold text-green-700 hover:underline">
              מדריך לתרגול אוצר מילים באנגלית
            </Link>
          )}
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
