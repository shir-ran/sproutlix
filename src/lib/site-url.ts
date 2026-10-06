function normalizeSiteUrl(value: string) {
  const withProtocol = /^https?:\/\//i.test(value) ? value : `https://${value}`
  const url = new URL(withProtocol)
  url.pathname = '/'
  url.search = ''
  url.hash = ''
  return url
}

export function getSiteUrl() {
  const configuredUrl = process.env.NEXT_PUBLIC_SITE_URL
    ?? process.env.VERCEL_PROJECT_PRODUCTION_URL
    ?? process.env.VERCEL_URL

  return configuredUrl
    ? normalizeSiteUrl(configuredUrl)
    : new URL('http://localhost:3000')
}

export function absoluteUrl(path: string) {
  return new URL(path, getSiteUrl()).toString()
}
