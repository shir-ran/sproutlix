import type { User } from '@supabase/supabase-js'
import Link from 'next/link'
import DashboardNavigation from '@/components/DashboardNavigation'
import DeleteAccountButton from '@/components/DeleteAccountButton'
import { INITIAL_GAME_QUOTA } from '@/lib/constants'
import type { createClient } from '@/lib/supabase/server'
import type { AppLocale } from '@/lib/site-language'

const COPY = {
  en: {
    heading: 'Account', intro: 'See the information Sproutlix keeps for your account.',
    profile: 'Profile and sign-in', email: 'Sign-in email', profileEmail: 'Saved profile email', phone: 'Phone number',
    name: 'Profile name', photo: 'Profile photo URL', id: 'Account ID', providers: 'Sign-in methods', emailProvider: 'Email',
    created: 'Account created', lastSignIn: 'Last sign-in', empty: 'Not recorded', unavailable: 'Unavailable',
    activity: 'Games and practice', privateGames: 'Private games', publicGames: 'Public games', sessions: 'Practice sessions',
    credits: 'Game credits remaining', viewGames: 'View My Games', viewSessions: 'View practice sessions',
    gamesData: 'Saved games include their content, settings, and play and completion counts. A random browser-session ID helps count each game completion once. Shared practice sessions store their title, game list, expiry, and link status. Practice-board progress and sound preferences stay in the browser used to play.',
    signInData: 'Supabase manages sign-in identities and sessions. Google sign-in can provide a name and profile photo. The account profile also stores your game credit balance and can store a copy of your email.',
    headingDelete: 'Delete your account',
    deletion: 'This permanently deletes your account, profile, private games, and practice sessions. Public games stay available with the link to your account removed. Any personal details written into public game content will still be visible.',
  },
  he: {
    heading: 'החשבון שלי', intro: 'כאן אפשר לראות איזה מידע Sproutlix שומר על החשבון שלך.',
    profile: 'פרופיל והתחברות', email: 'אימייל להתחברות', profileEmail: 'אימייל שנשמר בפרופיל', phone: 'מספר טלפון',
    name: 'שם בפרופיל', photo: 'כתובת תמונת הפרופיל', id: 'מזהה החשבון', providers: 'דרכי התחברות', emailProvider: 'אימייל',
    created: 'תאריך יצירת החשבון', lastSignIn: 'כניסה אחרונה', empty: 'לא נשמר', unavailable: 'לא זמין',
    activity: 'משחקים ותרגולים', privateGames: 'משחקים פרטיים', publicGames: 'משחקים ציבוריים', sessions: 'תרגולים',
    credits: 'זכויות יצירה שנותרו', viewGames: 'למשחקים שלי', viewSessions: 'לתרגולים שיצרתי',
    gamesData: 'משחקים שנשמרו כוללים תוכן, הגדרות ומספר הפעמים ששיחקו בהם והשלימו אותם. מזהה אקראי של ההפעלה בדפדפן עוזר לספור כל השלמה פעם אחת. בתרגול משותף נשמרים השם, רשימת המשחקים, תוקף הקישור והסטטוס שלו. ההתקדמות בלוח התרגול והעדפות השמע נשמרות בדפדפן שבו שיחקו.',
    signInData: 'Supabase מנהל את זהויות ההתחברות ואת ההתחברויות הפעילות. התחברות דרך Google יכולה לספק שם ותמונת פרופיל. בפרופיל נשמרת גם יתרת זכויות היצירה, ויכול להישמר בו עותק של כתובת האימייל.',
    headingDelete: 'מחיקת החשבון',
    deletion: 'הפעולה מוחקת לצמיתות את החשבון, הפרופיל, המשחקים הפרטיים והתרגולים. משחקים ציבוריים יישארו זמינים והקישור לחשבון יוסר מהם. פרטים אישיים שנכתבו בתוך התוכן של משחק ציבורי יישארו גלויים.',
  },
} as const

function metadataText(value: unknown) {
  return typeof value === 'string' && value.trim() ? value.trim() : undefined
}

export default async function AccountDetails({ user, supabase, locale }: {
  user: User
  supabase: Awaited<ReturnType<typeof createClient>>
  locale: AppLocale
}) {
  const copy = COPY[locale]
  const [profile, privateGames, publicGames, sessions] = await Promise.all([
    supabase.from('profiles').select('email, game_credits_remaining').eq('id', user.id).maybeSingle(),
    supabase.from('games').select('id', { count: 'exact', head: true }).eq('user_id', user.id).or('is_public.is.false,is_public.is.null'),
    supabase.from('games').select('id', { count: 'exact', head: true }).eq('user_id', user.id).eq('is_public', true),
    supabase.from('practice_sessions').select('id', { count: 'exact', head: true }).eq('owner_id', user.id),
  ])

  const providers = [...new Set(user.identities?.map(identity => identity.provider) ?? [])]
  const name = metadataText(user.user_metadata.full_name) ?? metadataText(user.user_metadata.name)
  const photo = metadataText(user.user_metadata.avatar_url) ?? metadataText(user.user_metadata.picture)
  const date = new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeZone: 'UTC' })
  const accountRows: { label: string; value: string; dir?: string }[] = [
    { label: copy.email, value: user.email || copy.empty, dir: 'ltr' },
    { label: copy.profileEmail, value: profile.error ? copy.unavailable : profile.data?.email || copy.empty, dir: 'ltr' },
    ...(user.phone ? [{ label: copy.phone, value: user.phone, dir: 'ltr' }] : []),
    ...(name ? [{ label: copy.name, value: name }] : []),
    ...(photo ? [{ label: copy.photo, value: photo, dir: 'ltr' }] : []),
    { label: copy.id, value: user.id, dir: 'ltr' },
    { label: copy.providers, value: providers.map(provider => provider === 'email' ? copy.emailProvider : provider === 'google' ? 'Google' : provider).join(', ') || copy.empty },
    { label: copy.created, value: date.format(new Date(user.created_at)) },
    { label: copy.lastSignIn, value: user.last_sign_in_at ? date.format(new Date(user.last_sign_in_at)) : copy.empty },
  ]
  const activityRows = [
    { label: copy.privateGames, value: privateGames.count ?? copy.unavailable },
    { label: copy.publicGames, value: publicGames.count ?? copy.unavailable },
    { label: copy.sessions, value: sessions.count ?? copy.unavailable },
    { label: copy.credits, value: profile.error ? copy.unavailable : profile.data?.game_credits_remaining ?? INITIAL_GAME_QUOTA },
  ]

  return (
    <div className="space-y-5">
      <header>
        <h1 className="text-2xl font-bold text-gray-900">{copy.heading}</h1>
        <p className="mt-1 text-sm text-gray-600">{copy.intro}</p>
      </header>
      <DashboardNavigation tab="account" locale={locale} />
      <section className="rounded-2xl border border-gray-200 bg-white p-5 sm:p-6">
        <h2 className="text-lg font-bold text-gray-900">{copy.profile}</h2>
        <dl className="mt-3 divide-y divide-gray-100">
          {accountRows.map(({ label, value, dir }) => (
            <div key={label} className="grid gap-1 py-3 text-sm sm:grid-cols-[12rem_minmax(0,1fr)]">
              <dt className="font-medium text-gray-600">{label}</dt>
              <dd className="break-all text-gray-900" dir={dir ?? 'auto'}>{value}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-3 text-sm leading-6 text-gray-600">{copy.signInData}</p>
      </section>
      <section className="rounded-2xl border border-gray-200 bg-white p-5 sm:p-6">
        <h2 className="text-lg font-bold text-gray-900">{copy.activity}</h2>
        <dl className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {activityRows.map(({ label, value }) => (
            <div key={label} className="rounded-xl bg-gray-50 p-3">
              <dt className="text-sm font-medium text-gray-600">{label}</dt>
              <dd className="mt-1 font-semibold text-gray-900">{value}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-4 text-sm leading-6 text-gray-600">{copy.gamesData}</p>
        <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm font-semibold text-green-700">
          <Link href={`/dashboard?lang=${locale}&tab=my`} className="hover:underline">{copy.viewGames}</Link>
          <Link href={`/dashboard?lang=${locale}&tab=practice`} className="hover:underline">{copy.viewSessions}</Link>
        </div>
      </section>
      <section className="rounded-2xl border border-red-200 bg-red-50 p-5 sm:p-6">
        <h2 className="text-lg font-bold text-red-900">{copy.headingDelete}</h2>
        <p className="my-3 text-sm leading-6 text-red-900">{copy.deletion}</p>
        <DeleteAccountButton locale={locale} />
      </section>
    </div>
  )
}
