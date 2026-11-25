import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { absoluteUrl } from '@/lib/site-url'

const pagePath = '/he/english-vocabulary-practice'
const title = 'תרגול אוצר מילים באנגלית לילדים באמצעות משחקים | Sproutlix'
const description = 'הופכים את רשימת המילים של הילד למשחק אישי עם הקראת מילים בקול: חידון, התאמה, ערבוב אותיות או השלמת משפטים. ללא הרשמה לילדים.'

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: pagePath },
  openGraph: {
    type: 'website',
    url: pagePath,
    locale: 'he_IL',
    siteName: 'Sproutlix',
    title,
    description,
    images: [{ url: '/social/sproutlix-facebook-post.png', width: 1200, height: 630, alt: 'משחקים לתרגול אוצר מילים באנגלית לילדים' }],
  },
  twitter: {
    card: 'summary_large_image',
    title,
    description,
    images: ['/social/sproutlix-facebook-post.png'],
  },
}

const gameTypes = [
  ['🔤', 'ערבוב אותיות', 'מרכיבים את המילה באנגלית מאותיות שהתערבבו ונעזרים ברמז.'],
  ['🃏', 'התאמת מילים', 'מתאימים בין המילה באנגלית לבין התרגום או הפירוש שלה.'],
  ['❓', 'חידון אוצר מילים', 'שומעים את המילה באנגלית ובוחרים את הפירוש הנכון מתוך מספר אפשרויות.'],
  ['📝', 'השלמת משפטים', 'בוחרים את המילה שמשלימה נכון את המשפט באנגלית.'],
] as const

const faqs = [
  ['איך מתרגלים אוצר מילים באנגלית בעזרת Sproutlix?', 'מעלים תמונה או קובץ, מדביקים רשימת מילים או מקלידים את המילים. לאחר מכן בוחרים סוג משחק, בודקים את התוצאה ומשתפים קישור עם הילד או הילדה.'],
  ['האם המשחקים בחינם?', 'אפשר לשחק במשחקים לדוגמה ללא הרשמה. יצירת חשבון להורה היא בחינם, ו־30 המשחקים הראשונים ניתנים ליצירה ללא תשלום וללא פרטי אשראי.'],
  ['האם הילד צריך לפתוח חשבון?', 'לא. רק ההורה שיוצר ומנהל את המשחקים צריך חשבון. הילד פותח את הקישור ומשחק בטלפון, בטאבלט או במחשב.'],
  ['אפשר להשתמש ברשימת המילים מבית הספר?', 'כן. זו המטרה המרכזית: להפוך את החומר שהילד באמת צריך ללמוד—כולל רשימת מילים להכתבה—למשחק אישי.'],
  ['אפשר ללמוד גם צרפתית, ספרדית וקוריאנית?', 'כן. במסך יצירת המשחק אפשר לבחור אנגלית, צרפתית, ספרדית או קוריאנית כשפת הלימוד. במשחקי אוצר מילים אפשר גם לשמוע את מילות הלימוד בקול ולהשתיק את ההגייה בכל עת.'],
] as const

export default function HebrewVocabularyPracticePage() {
  const structuredData = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage',
        '@id': `${absoluteUrl(pagePath)}#webpage`,
        url: absoluteUrl(pagePath),
        name: title,
        description,
        inLanguage: 'he',
        isPartOf: { '@id': `${absoluteUrl('/')}#application` },
        about: [
          { '@type': 'Thing', name: 'תרגול אוצר מילים באנגלית' },
          { '@type': 'Thing', name: 'משחקי אנגלית לילדים' },
        ],
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Sproutlix', item: absoluteUrl('/?lang=he') },
          { '@type': 'ListItem', position: 2, name: 'תרגול אוצר מילים באנגלית', item: absoluteUrl(pagePath) },
        ],
      },
    ],
  }

  return (
    <main lang="he" dir="rtl" className="min-h-screen bg-gradient-to-b from-green-50 via-white to-emerald-50 text-gray-800">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }} />
      <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <Link href="/?lang=he" className="text-2xl font-black text-green-700">🌱 Sproutlix</Link>
          <nav aria-label="ניווט ראשי" className="flex flex-wrap items-center gap-3 text-sm font-bold">
            <Link href="/guide?lang=he" className="text-gray-600 hover:text-green-700 hover:underline">מדריך להורים</Link>
            <Link href="/about?lang=he" className="text-gray-600 hover:text-green-700 hover:underline">אודות</Link>
            <Link href="/login?mode=signup&lang=he" className="rounded-xl bg-green-600 px-5 py-2.5 text-white shadow-sm transition hover:bg-green-700">יצירת משחק בחינם</Link>
          </nav>
        </header>

        <article>
          <section className="grid items-center gap-10 py-12 lg:grid-cols-[1.05fr_0.95fr] lg:py-20">
            <div>
              <p className="inline-flex rounded-full bg-green-100 px-4 py-2 text-sm font-bold text-green-800">תרגול אישי מהמילים של בית הספר</p>
              <h1 className="mt-5 text-4xl font-black leading-tight text-gray-900 sm:text-6xl">תרגול אוצר מילים באנגלית שהופך את הרשימה למשחק</h1>
              <p className="mt-6 max-w-2xl text-lg leading-8 text-gray-600">במקום לחזור שוב ושוב על דף מילים, הופכים את הרשימה שהילד באמת צריך ללמוד למשחק קצר ואישי. אפשר לתרגל משמעות, איות, התאמה והשלמת משפטים, ולשמוע את מילות הלימוד בקול—בכל מכשיר וללא חשבון לילד.</p>
              <div className="mt-7 flex flex-wrap gap-3">
                <Link href="/login?mode=signup&lang=he" className="rounded-xl bg-green-600 px-6 py-3 font-bold text-white shadow-md transition hover:bg-green-700">יצירת משחק ראשון בחינם</Link>
                <Link href="/try/travel-words-matching?lang=he" className="rounded-xl border-2 border-green-600 bg-white px-6 py-3 font-bold text-green-700 transition hover:bg-green-50">משחק לדוגמה ללא הרשמה</Link>
              </div>
              <p className="mt-4 text-sm font-semibold text-gray-500">30 משחקים ראשונים בחינם · אין צורך בפרטי אשראי · ילדים משחקים ללא הרשמה</p>
            </div>
            <div className="overflow-hidden rounded-3xl border border-green-100 bg-white p-3 shadow-xl shadow-green-900/10">
              <Image src="/product-demo/03-gameplay.webp" alt="ילד מתרגל אוצר מילים באנגלית באמצעות חידון של Sproutlix בטאבלט" width={900} height={675} priority className="h-auto w-full rounded-2xl object-cover" />
            </div>
          </section>

          <section aria-labelledby="why-practice" className="rounded-3xl border border-green-100 bg-white p-6 shadow-sm sm:p-10">
            <h2 id="why-practice" className="text-3xl font-black text-gray-900">איך הופכים רשימת מילים לתרגול שימושי?</h2>
            <p className="mt-4 max-w-4xl text-base leading-8 text-gray-600">אותה רשימה יכולה לתרגל כמה מיומנויות שונות. זיהוי התרגום בודק הבנה, ערבוב אותיות מחזק איות, ושילוב המילה במשפט עוזר להבין כיצד משתמשים בה. Sproutlix מאפשר לבחור את סוג התרגול המתאים לרשימה ולילד.</p>
            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {gameTypes.map(([emoji, name, text]) => (
                <section key={name} className="rounded-2xl border border-gray-100 bg-gray-50 p-5">
                  <p className="text-3xl" aria-hidden="true">{emoji}</p>
                  <h3 className="mt-3 text-lg font-black text-gray-900">{name}</h3>
                  <p className="mt-2 text-sm leading-6 text-gray-600">{text}</p>
                </section>
              ))}
            </div>
          </section>

          <section className="grid items-center gap-10 py-16 lg:grid-cols-2">
            <div className="overflow-hidden rounded-3xl border border-gray-100 bg-white p-3 shadow-lg">
              <Image src="/product-demo/01-source-list-safe.webp" alt="רשימת מילים באנגלית ותרגומים בעברית על לוח כיתה" width={1440} height={900} className="h-auto w-full rounded-2xl object-cover" />
            </div>
            <div>
              <h2 className="text-3xl font-black text-gray-900">מתחילים מהחומר שהילד כבר קיבל</h2>
              <ol className="mt-6 space-y-5">
                {[
                  ['1', 'מעלים את הרשימה', 'מצלמים את דף העבודה, מעלים קובץ, מדביקים רשימת מילים או מקלידים כמה דוגמאות.'],
                  ['2', 'בוחרים שפה וסוג תרגול', 'בוחרים אנגלית, צרפתית, ספרדית או קוריאנית, ולאחר מכן משחק, שפת תרגום, מספר שאלות והודעות אישיות.'],
                  ['3', 'בודקים ומשתפים', 'עוברים על המשחק ושולחים לילד קישור אחד. אין צורך בהתקנה או בחשבון נוסף.'],
                ].map(([number, heading, text]) => (
                  <li key={number} className="flex gap-4">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-green-600 font-black text-white">{number}</span>
                    <div><h3 className="font-black text-gray-900">{heading}</h3><p className="mt-1 leading-7 text-gray-600">{text}</p></div>
                  </li>
                ))}
              </ol>
            </div>
          </section>

          <section aria-labelledby="free-games" className="rounded-3xl bg-gray-900 px-6 py-10 text-white sm:px-10">
            <h2 id="free-games" className="text-3xl font-black">משחקים חינם לתרגול מילים באנגלית</h2>
            <p className="mt-4 max-w-3xl leading-8 text-gray-300">אפשר להתחיל מיד בארבעה משחקים לדוגמה ללא הרשמה. לאחר מכן הורה יכול לפתוח חשבון בחינם וליצור משחקים חדשים מהרשימות האישיות של הילד.</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href="/try/conversation-starters?lang=he" className="rounded-xl bg-white px-5 py-3 font-bold text-gray-900 hover:bg-green-50">ערבוב אותיות</Link>
              <Link href="/try/travel-words-matching?lang=he" className="rounded-xl bg-white px-5 py-3 font-bold text-gray-900 hover:bg-green-50">התאמת מילים</Link>
              <Link href="/try/technology-quick-quiz?lang=he" className="rounded-xl bg-white px-5 py-3 font-bold text-gray-900 hover:bg-green-50">חידון קצר</Link>
              <Link href="/try/possessives-fill-the-blank?lang=he" className="rounded-xl bg-white px-5 py-3 font-bold text-gray-900 hover:bg-green-50">השלמת משפטים</Link>
            </div>
          </section>

          <section aria-labelledby="questions" className="py-16">
            <h2 id="questions" className="text-center text-3xl font-black text-gray-900">שאלות נפוצות על תרגול אוצר מילים באנגלית</h2>
            <div className="mx-auto mt-8 grid max-w-4xl gap-4">
              {faqs.map(([question, answer]) => (
                <details key={question} className="group rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
                  <summary className="cursor-pointer list-none font-black text-gray-900">{question}</summary>
                  <p className="mt-3 leading-7 text-gray-600">{answer}</p>
                </details>
              ))}
            </div>
          </section>

          <section className="rounded-3xl border border-green-200 bg-green-100 px-6 py-10 text-center sm:px-10">
            <h2 className="text-3xl font-black text-gray-900">יש לכם רשימת מילים לתרגול?</h2>
            <p className="mx-auto mt-3 max-w-2xl leading-7 text-gray-600">הפכו אותה למשחק אישי בתוך דקות ושלחו לילד קישור מוכן למשחק.</p>
            <Link href="/login?mode=signup&lang=he" className="mt-6 inline-flex rounded-xl bg-green-600 px-6 py-3 font-bold text-white shadow-md transition hover:bg-green-700">יצירת משחק בחינם</Link>
          </section>
        </article>

        <footer className="mt-12 border-t border-gray-200 py-8 text-center text-sm text-gray-500">
          <Link href="/?lang=he" className="font-semibold text-green-700 hover:underline">Sproutlix</Link> · משחקי אנגלית אישיים לילדים
        </footer>
      </div>
    </main>
  )
}
