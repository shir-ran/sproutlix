import type { MetadataRoute } from 'next'
import { absoluteUrl } from '@/lib/site-url'
import { sampleGameCards } from '@/lib/sample-games'

const lastModified = new Date('2026-11-16T00:00:00+02:00')

function localizedEntries(
  englishPath: string,
  hebrewPath: string,
  priority: number,
  changeFrequency: 'weekly' | 'monthly'
): MetadataRoute.Sitemap {
  const languages = {
    en: absoluteUrl(englishPath),
    he: absoluteUrl(hebrewPath),
    'x-default': absoluteUrl(englishPath),
  }

  return [englishPath, hebrewPath].map((path) => ({
      url: absoluteUrl(path),
      lastModified,
      changeFrequency,
      priority,
      alternates: {
        languages,
      },
    }))
}

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    ...localizedEntries('/?lang=en', '/?lang=he', 1, 'weekly'),
    ...localizedEntries('/guide?lang=en', '/guide?lang=he', 0.7, 'monthly'),
    ...localizedEntries('/practice-sessions?lang=en', '/practice-sessions?lang=he', 0.8, 'monthly'),
    ...localizedEntries('/about?lang=en', '/about?lang=he', 0.6, 'monthly'),
    {
      url: absoluteUrl('/he/english-vocabulary-practice'),
      lastModified,
      changeFrequency: 'monthly',
      priority: 0.9,
    },
    ...sampleGameCards.flatMap((game) => localizedEntries(
      `/try/${game.slug}?lang=en`,
      `/try/${game.slug}?lang=he`,
      0.65,
      'monthly'
    )),
  ]
}
