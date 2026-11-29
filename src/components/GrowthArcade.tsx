'use client'

import Link from 'next/link'
import { useState, useSyncExternalStore, type FormEvent } from 'react'
import GrowthPlant from '@/components/GrowthPlant'
import GrowthProgressShare from '@/components/GrowthProgressShare'
import { MAX_RECOMMENDED_AGE, MIN_RECOMMENDED_AGE } from '@/lib/constants'
import { growthCopy, growthGameLabels } from '@/lib/growth-copy'
import {
  GROWTH_GAME_TYPES, GROWTH_LOCALES, growthLanguages, growthSnapshot, isGrowthLocale,
  matchesGrowthGame, readGrowthSession, setGrowthAgeFilter, startGrowthSession, subscribeToGrowth,
  type GrowthGame, type GrowthLocale, type GrowthSession,
} from '@/lib/growth-session'
import { isLearningLanguage } from '@/lib/learning-languages'
import { getDirection, languageNames } from '@/lib/site-language'

const ages = Array.from({ length: MAX_RECOMMENDED_AGE - MIN_RECOMMENDED_AGE + 1 }, (_, i) => MIN_RECOMMENDED_AGE + i)
const gameArt = {
  word_scramble: { icon: '🔤', color: 'bg-purple-300 text-purple-950' },
  matching_cards: { icon: '🃏', color: 'bg-teal-300 text-teal-950' },
  quiz: { icon: '⚡', color: 'bg-amber-200 text-amber-950' },
  fill_blank: { icon: '🧩', color: 'bg-sky-300 text-sky-950' },
}
const field = 'w-full rounded-xl border border-green-200 bg-white px-4 py-3 text-base text-gray-900 focus-visible:outline-2 focus-visible:outline-green-600'
const action = 'rounded-xl bg-green-700 px-5 py-3 font-bold text-white transition hover:bg-green-800 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-green-600'
const secondary = 'rounded-xl border border-green-200 bg-white px-4 py-2.5 font-semibold text-green-800 transition hover:bg-green-50'
const languageCodes = { English: 'en', French: 'fr', Spanish: 'es', Korean: 'ko' } as const

function Setup({ saved, initialLocale, onClose }: { saved: GrowthSession | null; initialLocale: GrowthLocale; onClose: () => void }) {
  const [locale, setLocale] = useState(saved?.locale ?? initialLocale)
  const [language, setLanguage] = useState(saved?.language ?? growthLanguages(locale)[0])
  const copy = growthCopy[locale]
  const languageNamesForLocale = new Intl.DisplayNames([locale], { type: 'language' })

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const age = Number(new FormData(event.currentTarget).get('age'))
    if (!ages.includes(age) || !growthLanguages(locale).includes(language)) return
    startGrowthSession({ locale, language, age })
    onClose()
  }

  return (
    <div lang={locale} dir={getDirection(locale)} className="grid gap-5 lg:grid-cols-[1.2fr_1fr]">
      <section className="rounded-3xl border border-green-200 bg-gradient-to-br from-green-50 to-sky-50 p-6 text-center sm:p-9">
        <h1 className="text-4xl font-black tracking-tight text-green-900 sm:text-6xl">{copy.setupTitle}</h1>
        <p className="mx-auto mt-4 max-w-md text-lg leading-relaxed text-gray-700">{copy.setupIntro}</p>
        <GrowthPlant completed={0} />
      </section>
      <form onSubmit={submit} className="space-y-5 rounded-3xl border border-green-200 bg-white shadow-sm p-6 sm:p-8">
        <label className="block space-y-2 font-semibold">
          <span>{copy.display}</span>
          <select value={locale} className={field} onChange={event => {
            const next = event.target.value
            if (!isGrowthLocale(next)) return
            setLocale(next)
            if (!growthLanguages(next).includes(language)) setLanguage(growthLanguages(next)[0])
          }}>
            {GROWTH_LOCALES.map(value => <option key={value} value={value}>{languageNames[value]}</option>)}
          </select>
        </label>
        <label className="block space-y-2 font-semibold">
          <span>{copy.target}</span>
          <select value={language} className={field} onChange={event => {
            if (isLearningLanguage(event.target.value)) setLanguage(event.target.value)
          }}>
            {growthLanguages(locale).map(value => <option key={value} value={value}>{languageNamesForLocale.of(languageCodes[value])}</option>)}
          </select>
        </label>
        <label className="block space-y-2 font-semibold">
          <span>{copy.age}</span>
          <select name="age" required defaultValue={saved?.age ?? ''} className={field}>
            <option value="" disabled>{copy.pickAge}</option>
            {ages.map(age => <option key={age} value={age}>{age}</option>)}
          </select>
        </label>
        <div className="flex flex-wrap gap-3">
          <button type="submit" className={action}>{saved ? copy.restart : copy.start}</button>
          {saved && <button type="button" onClick={onClose} className={secondary}>{copy.cancel}</button>}
        </div>
        <p className="text-sm text-gray-600">{copy.local}</p>
      </form>
    </div>
  )
}

function GameBoard({ session, games, unavailable, siteUrl, onEdit }: {
  session: GrowthSession; games: GrowthGame[]; unavailable: boolean; siteUrl: string; onEdit: () => void
}) {
  const { locale, completed, includeOtherAges } = session
  const copy = growthCopy[locale]
  const [search, setSearch] = useState('')
  const [type, setType] = useState('')
  const [limit, setLimit] = useState(24)
  const searched = search.trim().toLocaleLowerCase(locale)
  const sessionGames = games.filter(game => matchesGrowthGame(game, session))
  const visible = sessionGames.filter(game => (!type || type === game.game_type)
    && (!searched || `${game.title} ${game.subject ?? ''}`.toLocaleLowerCase(locale).includes(searched)))
  const completedSet = new Set(completed)

  return (
    <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_18rem]">
      <section className="min-w-0">
        <div className="flex items-start justify-between gap-3">
          <h1 className="text-3xl font-black tracking-tight text-gray-900 sm:text-5xl">{copy.title}</h1>
          <button type="button" onClick={onEdit} className={`${secondary} shrink-0 px-3 py-2 text-sm lg:hidden`}>
            {copy.settings}
          </button>
        </div>
        <details className="mt-2 rounded-xl border border-green-200 bg-green-50 px-3 py-2 lg:hidden">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-sm font-bold text-green-900">
            <span>{copy.garden}</span>
            <span>{copy.count(completed.length)}</span>
          </summary>
          <div className="pt-2 text-center">
            <GrowthPlant completed={completed.length} />
            <p className="text-sm text-gray-600">{copy.local}</p>
            <GrowthProgressShare session={session} siteUrl={siteUrl} />
          </div>
        </details>
        <div className="mt-3 grid gap-2 rounded-2xl border border-green-200 bg-white p-3 sm:mt-5 sm:grid-cols-2 sm:gap-3 sm:p-4">
          <input type="search" aria-label={copy.search} placeholder={copy.search} value={search} className={field}
            onChange={event => { setSearch(event.target.value); setLimit(24) }} />
          <select aria-label={copy.allTypes} value={type} className={field} onChange={event => { setType(event.target.value); setLimit(24) }}>
            <option value="">{copy.allTypes}</option>
            {GROWTH_GAME_TYPES.map(value => <option key={value} value={value}>{growthGameLabels[locale][value]}</option>)}
          </select>
          <label className="flex items-center gap-2 text-sm font-medium text-gray-700 sm:col-span-2">
            <input type="checkbox" checked={includeOtherAges} onChange={event => { setGrowthAgeFilter(event.target.checked); setLimit(24) }} className="size-5 accent-lime-300" />
            {copy.otherAges}
          </label>
        </div>
        {unavailable || visible.length === 0 ? (
          <p role={unavailable ? 'alert' : 'status'} className="mt-5 rounded-2xl border border-green-200 bg-white p-5 text-gray-700">
            {unavailable ? copy.unavailable : sessionGames.length ? copy.noResults : copy.empty}
          </p>
        ) : (
          <ul className="mt-3 grid gap-3 sm:mt-5 sm:grid-cols-2 sm:gap-4">
            {visible.slice(0, limit).map(game => {
              const art = gameArt[game.game_type]
              const done = completedSet.has(game.id)
              return (
                <li key={game.id} className="rounded-2xl border border-green-200 bg-white p-3 shadow-sm transition hover:border-green-500 hover:shadow-md sm:p-4">
                  <Link href={`/play/${game.id}?growth=${locale}&lang=${locale}`} prefetch={false} className="flex h-full flex-col gap-2 rounded-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-lime-300 sm:gap-3">
                    <div className="flex items-center justify-between gap-2">
                      <span aria-hidden="true" className={`grid size-10 place-items-center rounded-xl text-xl sm:size-12 sm:text-2xl ${art.color}`}>{art.icon}</span>
                      {done && <span className="rounded-full bg-emerald-400/15 px-3 py-1 text-sm font-bold text-emerald-200">✓ {copy.done}</span>}
                    </div>
                    <div className="grow">
                      <h2 dir="auto" className="break-words text-lg font-bold text-gray-900 sm:text-xl">{game.title}</h2>
                      <p className="mt-1 text-sm text-gray-600">{growthGameLabels[locale][game.game_type]} · {game.target_age == null ? copy.untagged : copy.ageTag(game.target_age)}</p>
                    </div>
                    <span className="font-bold text-green-900">{done ? copy.replay : copy.play}</span>
                  </Link>
                </li>
              )
            })}
          </ul>
        )}
        {visible.length > limit && <button type="button" className={`mt-5 ${secondary}`} onClick={() => setLimit(current => current + 24)}>
          {{ en: 'More games', he: 'עוד משחקים', ru: 'Больше игр', ar: 'المزيد من الألعاب' }[locale]}
        </button>}
      </section>
      <aside className="hidden rounded-3xl border border-green-200 bg-green-50 p-5 text-center shadow-sm lg:block">
        <h2 className="text-2xl font-black text-green-900">{copy.garden}</h2>
        <GrowthPlant completed={completed.length} />
        <p className="font-bold text-green-800">{copy.count(completed.length)}</p>
        <p className="mt-2 text-sm text-gray-600">{copy.local}</p>
        <GrowthProgressShare session={session} siteUrl={siteUrl} />
        <button type="button" onClick={onEdit} className={`mt-4 ${secondary}`}>{copy.settings}</button>
      </aside>
    </div>
  )
}

export default function GrowthArcade({ initialLocale, games, unavailable, siteUrl }: {
  initialLocale: GrowthLocale; games: GrowthGame[]; unavailable: boolean; siteUrl: string
}) {
  const stored = useSyncExternalStore(subscribeToGrowth, growthSnapshot, () => '')
  const session = readGrowthSession(stored)
  const [editing, setEditing] = useState(false)
  const locale = session?.locale ?? initialLocale
  return (
    <main lang={locale} dir={getDirection(locale)} className="min-h-screen bg-gradient-to-b from-sky-50 via-white to-green-50 px-4 py-3 text-gray-800 sm:px-8 sm:py-6">
      <div className="mx-auto max-w-6xl">
        <header className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-green-200 pb-3 sm:mb-7 sm:pb-5">
          <Link href={`/?lang=${locale === 'he' ? 'he' : 'en'}`} className="font-black text-green-900">🌱 Sproutlix</Link>
          <span className="font-bold text-gray-700">{growthCopy[locale].portal}</span>
        </header>
        {session && !editing
          ? <GameBoard key={`${session.locale}-${session.language}-${session.age}`} session={session} games={games} unavailable={unavailable} siteUrl={siteUrl} onEdit={() => setEditing(true)} />
          : <Setup saved={session} initialLocale={initialLocale} onClose={() => setEditing(false)} />}
      </div>
    </main>
  )
}
