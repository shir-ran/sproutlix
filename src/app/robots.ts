import type { MetadataRoute } from 'next'
import { absoluteUrl, getSiteUrl } from '@/lib/site-url'

const privatePaths = ['/api/', '/auth/', '/dashboard', '/login', '/next-game']

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: privatePaths,
      },
      {
        userAgent: 'OAI-SearchBot',
        allow: '/',
        disallow: privatePaths,
      },
    ],
    sitemap: absoluteUrl('/sitemap.xml'),
    host: getSiteUrl().origin,
  }
}
