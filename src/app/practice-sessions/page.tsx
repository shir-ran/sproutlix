import type { Metadata } from 'next'
import Link from 'next/link'
import LocaleToggle from '@/components/LocaleToggle'
import { getAppLocale, getDirection, type AppLocale } from '@/lib/site-language'
import { absoluteUrl } from '@/lib/site-url'

const PAGE_METADATA = {
  en: {
    title: 'Practice sessions for kids | Sproutlix',
    description: 'Combine one or more Sproutlix games into one child-friendly practice session, then share the whole mission board with one link.',
  },
  he: {
    title: 'תרגולים לילדים | Sproutlix',
    description: 'מחברים משחק Sproutlix אחד או יותר לתרגול ידידותי לילדים ומשתפים את כל לוח המשימות בקישור אחד.',
  },
} as const

const COPY = {
  en: {
    home: 'Sproutlix home',
    eyebrow: 'New: practice sessions',
    title: 'Turn several games into one practice mission board',
    intro: 'Choose one or more games you already created, arrange them in one session, and send your child a single link. They can choose the next mission and see what they have completed—without creating an account.',
    create: 'Create a practice session',
    guide: 'See the instructions',
    benefits: [
      ['One link for the whole practice', 'Bundle matching, quizzes, word scrambles and other games into one clear mission board.'],
      ['You control the session', 'Choose the games, set their display order, name the session and decide when the link expires.'],
      ['Easy for children to continue', 'Completed missions are remembered in the same browser, and every game can be replayed.'],
    ],
    exampleEyebrow: 'Example',
    exampleTitle: "Today's English practice",
    exampleText: 'This is what a child might see after finishing the first mission.',
    progress: '1 of 3 missions complete',
    choose: 'Choose your next mission',
    complete: 'Complete',
    start: 'Start mission',
    replay: 'Play again',
    games: [
      ['🃏', 'Travel words', 'Matching cards'],
      ['🔤', 'Spelling warm-up', 'Word scramble'],
      ['🎯', 'Quick vocabulary quiz', 'Vocabulary quiz'],
    ],
    howEyebrow: 'Step by step',
    howTitle: 'How to create and share a session',
    steps: [
      ['Choose games', 'Sign in, open My Games, and select “Add to practice session” on every game you want to include.'],
      ['Build the session', 'Select “Create practice session,” give it a name, and arrange the games in the order you want them displayed.'],
      ['Choose an expiry', 'Keep the link active for 24 hours, 7 days or 30 days. You can also disable it earlier.'],
      ['Share one link', 'Copy or share the session link. Your child opens it and chooses which mission to play next.'],
      ['Manage it later', 'Use the Practice Sessions tab to preview, copy, share or disable sessions you created.'],
    ],
    goodToKnow: 'Good to know',
    notes: [
      ['Uses your existing games', 'Creating a session does not create more games or use additional game credits.'],
      ['Progress stays on the child’s device', 'Mission completion is stored only in the browser used for the session. It will not follow the child to another device or browser.'],
      ['Private practice', 'Parents can manage the session link, but Sproutlix does not show them the child’s answers or mission progress.'],
    ],
    closingTitle: 'Ready to collect this week’s practice in one place?',
    closingText: 'Choose a few games from My Games and turn them into a simple mission board for your child.',
    signUp: 'Start with Sproutlix',
  },
  he: {
    home: 'לעמוד הבית של Sproutlix',
    eyebrow: 'חדש: תרגולים',
    title: 'מחברים כמה משחקים ללוח משימות אחד',
    intro: 'בוחרים משחק אחד או יותר שכבר יצרתם, מסדרים אותם בתרגול אחד ושולחים לילד קישור יחיד. הילד יכול לבחור את המשימה הבאה ולראות מה כבר הושלם—ללא יצירת חשבון.',
    create: 'יצירת תרגול',
    guide: 'להוראות השימוש',
    benefits: [
      ['קישור אחד לכל התרגול', 'מחברים משחקי התאמה, חידונים, ערבוב אותיות ומשחקים נוספים ללוח משימות ברור.'],
      ['התרגול בשליטתכם', 'בוחרים משחקים, קובעים את סדר התצוגה, נותנים שם לתרגול ומחליטים מתי הקישור יפוג.'],
      ['קל לילדים להמשיך', 'המשימות שהושלמו נשמרות באותו דפדפן, ואפשר לשחק שוב בכל משחק.'],
    ],
    exampleEyebrow: 'דוגמה',
    exampleTitle: 'תרגול האנגלית להיום',
    exampleText: 'כך יכול להיראות הלוח של הילד לאחר השלמת המשימה הראשונה.',
    progress: 'משימה 1 מתוך 3 הושלמה',
    choose: 'בחרו את המשימה הבאה',
    complete: 'הושלם',
    start: 'התחלת משימה',
    replay: 'משחק נוסף',
    games: [
      ['🃏', 'מילים בנושא טיול', 'קלפים תואמים'],
      ['🔤', 'חימום איות', 'ערבוב אותיות'],
      ['🎯', 'חידון אוצר מילים קצר', 'חידון אוצר מילים'],
    ],
    howEyebrow: 'שלב אחר שלב',
    howTitle: 'איך יוצרים ומשתפים תרגול',
    steps: [
      ['בוחרים משחקים', 'מתחברים, פותחים את ״המשחקים שלי״ ומסמנים ״הוספה לתרגול״ בכל משחק שרוצים לכלול.'],
      ['בונים את התרגול', 'לוחצים על ״יצירת תרגול״, נותנים לו שם ומסדרים את המשחקים לפי סדר התצוגה הרצוי.'],
      ['בוחרים תוקף', 'משאירים את הקישור פעיל ל-24 שעות, 7 ימים או 30 ימים. אפשר גם להשבית אותו מוקדם יותר.'],
      ['משתפים קישור אחד', 'מעתיקים או משתפים את הקישור לתרגול. הילד פותח אותו ובוחר איזו משימה לשחק עכשיו.'],
      ['מנהלים בהמשך', 'בלשונית ״תרגולים״ אפשר לצפות בתרגול, להעתיק או לשתף את הקישור ולהשבית אותו.'],
    ],
    goodToKnow: 'כדאי לדעת',
    notes: [
      ['משתמשים במשחקים הקיימים', 'יצירת תרגול אינה יוצרת משחקים נוספים ואינה משתמשת במכסת המשחקים.'],
      ['ההתקדמות נשמרת במכשיר של הילד', 'השלמת משימות נשמרת רק בדפדפן שבו נעשה התרגול. היא לא תעבור למכשיר או לדפדפן אחר.'],
      ['תרגול פרטי', 'ההורים יכולים לנהל את הקישור לתרגול, אך Sproutlix אינו מציג להם את תשובות הילד או את ההתקדמות במשימות.'],
    ],
    closingTitle: 'מוכנים לרכז את התרגול של השבוע במקום אחד?',
    closingText: 'בחרו כמה משחקים מתוך ״המשחקים שלי״ והפכו אותם ללוח משימות פשוט עבור הילד.',
    signUp: 'מתחילים עם Sproutlix',
  },
} satisfies Record<AppLocale, {
  home: string
  eyebrow: string
  title: string
  intro: string
  create: string
  guide: string
  benefits: Array<[string, string]>
  exampleEyebrow: string
  exampleTitle: string
  exampleText: string
  progress: string
  choose: string
  complete: string
  start: string
  replay: string
  games: Array<[string, string, string]>
  howEyebrow: string
  howTitle: string
  steps: Array<[string, string]>
  goodToKnow: string
  notes: Array<[string, string]>
  closingTitle: string
  closingText: string
  signUp: string
}>

export async function generateMetadata({ searchParams }: { searchParams: Promise<{ lang?: string }> }): Promise<Metadata> {
  const locale = getAppLocale((await searchParams).lang)
  const copy = PAGE_METADATA[locale]
  const canonical = `/practice-sessions?lang=${locale}`

  return {
    title: { absolute: copy.title },
    description: copy.description,
    alternates: {
      canonical,
      languages: {
        en: absoluteUrl('/practice-sessions?lang=en'),
        he: absoluteUrl('/practice-sessions?lang=he'),
        'x-default': absoluteUrl('/practice-sessions?lang=en'),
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
  }
}

export default async function PracticeSessionsPage({ searchParams }: { searchParams: Promise<{ lang?: string }> }) {
  const locale = getAppLocale((await searchParams).lang)
  const copy = COPY[locale]
  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'HowTo',
    name: copy.howTitle,
    description: PAGE_METADATA[locale].description,
    inLanguage: locale,
    totalTime: 'PT5M',
    step: copy.steps.map(([name, text], index) => ({
      '@type': 'HowToStep',
      position: index + 1,
      name,
      text,
    })),
  }

  return (
    <main lang={locale} dir={getDirection(locale)} className="min-h-screen bg-gradient-to-b from-green-50 via-white to-emerald-50 text-gray-800">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }} />
      <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <Link href={`/?lang=${locale}`} className="text-3xl font-black tracking-tight text-green-700" aria-label={copy.home}>
            🌱 Sproutlix
          </Link>
          <LocaleToggle
            locale={locale}
            englishHref="/practice-sessions?lang=en"
            hebrewHref="/practice-sessions?lang=he"
          />
        </header>

        <section className="grid items-center gap-10 py-12 lg:grid-cols-[0.9fr_1.1fr] lg:py-20">
          <div>
            <p className="inline-flex rounded-full bg-green-100 px-4 py-2 text-sm font-bold text-green-800">{copy.eyebrow}</p>
            <h1 className="mt-4 text-4xl font-black leading-tight tracking-tight text-gray-900 sm:text-6xl">{copy.title}</h1>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-gray-600">{copy.intro}</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href={`/login?lang=${locale}`} className="rounded-xl bg-green-600 px-6 py-3 font-bold text-white shadow-md transition hover:bg-green-700">
                {copy.create}
              </Link>
              <Link href="#instructions" className="rounded-xl border-2 border-green-600 bg-white px-6 py-3 font-bold text-green-700 transition hover:bg-green-50">
                {copy.guide}
              </Link>
            </div>
          </div>

          <SessionExample copy={copy} />
        </section>

        <section aria-label={copy.eyebrow} className="grid gap-5 pb-16 md:grid-cols-3">
          {copy.benefits.map(([title, description], index) => (
            <article key={title} className="rounded-3xl border border-green-100 bg-white p-6 shadow-sm">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-green-100 text-xl" aria-hidden="true">
                {['🔗', '🛠️', '✅'][index]}
              </span>
              <h2 className="mt-4 text-xl font-black text-gray-900">{title}</h2>
              <p className="mt-2 leading-7 text-gray-600">{description}</p>
            </article>
          ))}
        </section>

        <section id="instructions" aria-labelledby="instructions-heading" className="scroll-mt-6 rounded-3xl bg-gray-900 px-5 py-10 text-white shadow-xl sm:px-10 sm:py-14">
          <p className="text-sm font-bold uppercase tracking-[0.2em] text-green-300">{copy.howEyebrow}</p>
          <h2 id="instructions-heading" className="mt-2 text-3xl font-black sm:text-4xl">{copy.howTitle}</h2>
          <ol className="mt-9 grid gap-5 lg:grid-cols-5">
            {copy.steps.map(([title, description], index) => (
              <li key={title} className="rounded-2xl bg-white/10 p-5">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-green-400 font-black text-gray-900">{index + 1}</span>
                <h3 className="mt-4 text-lg font-black">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-gray-300">{description}</p>
              </li>
            ))}
          </ol>
        </section>

        <section aria-labelledby="good-to-know-heading" className="py-16">
          <h2 id="good-to-know-heading" className="text-center text-3xl font-black text-gray-900 sm:text-4xl">{copy.goodToKnow}</h2>
          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {copy.notes.map(([title, description]) => (
              <article key={title} className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
                <h3 className="text-lg font-black text-green-800">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-gray-600">{description}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="mb-8 rounded-3xl border border-green-200 bg-green-100 px-5 py-10 text-center sm:px-10">
          <h2 className="text-3xl font-black text-gray-900">{copy.closingTitle}</h2>
          <p className="mx-auto mt-3 max-w-2xl leading-7 text-gray-600">{copy.closingText}</p>
          <Link href={`/login?mode=signup&lang=${locale}`} className="mt-6 inline-flex rounded-xl bg-green-600 px-6 py-3 font-bold text-white shadow-md transition hover:bg-green-700">
            {copy.signUp}
          </Link>
        </section>
      </div>
    </main>
  )
}

function SessionExample({ copy }: { copy: (typeof COPY)[AppLocale] }) {
  return (
    <div className="rounded-[2rem] border border-green-100 bg-white p-5 shadow-2xl shadow-green-900/10 sm:p-7">
      <p className="text-xs font-black uppercase tracking-[0.2em] text-green-700">{copy.exampleEyebrow}</p>
      <h2 className="mt-2 text-2xl font-black text-gray-900">{copy.exampleTitle}</h2>
      <p className="mt-2 text-sm leading-6 text-gray-500">{copy.exampleText}</p>
      <div className="mt-5 h-3 overflow-hidden rounded-full bg-gray-100">
        <div className="h-full w-1/3 rounded-full bg-green-500" />
      </div>
      <p className="mt-2 text-sm font-bold text-green-700">{copy.progress}</p>
      <p className="mt-6 font-black text-gray-800">{copy.choose}</p>
      <div className="mt-3 space-y-3">
        {copy.games.map(([emoji, title, type], index) => {
          const isComplete = index === 0
          return (
            <article key={title} className={`flex items-center gap-4 rounded-2xl border p-4 ${isComplete ? 'border-green-200 bg-green-50' : 'border-gray-100 bg-white shadow-sm'}`}>
              <span className="text-3xl" aria-hidden="true">{emoji}</span>
              <div className="min-w-0 flex-1">
                <h3 className="font-black text-gray-900">{title}</h3>
                <p className="text-sm text-gray-500">{type}</p>
              </div>
              <span className={`shrink-0 rounded-lg px-3 py-2 text-xs font-black ${isComplete ? 'bg-green-600 text-white' : 'bg-gray-100 text-gray-700'}`}>
                {isComplete ? `${copy.complete} · ${copy.replay}` : copy.start}
              </span>
            </article>
          )
        })}
      </div>
    </div>
  )
}
