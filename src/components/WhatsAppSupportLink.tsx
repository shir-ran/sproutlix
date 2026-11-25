import type { Locale } from '@/lib/site-language'

const labels: Record<Locale, string> = {
  en: 'WhatsApp support',
  he: 'תמיכה בוואטסאפ',
  ru: 'Поддержка в WhatsApp',
  fr: 'Assistance sur WhatsApp',
  ar: 'الدعم عبر واتساب',
}

export default function WhatsAppSupportLink({ href, locale, className }: {
  href?: string
  locale: Locale
  className: string
}) {
  if (!href) return null

  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={className}>
      {labels[locale]}
    </a>
  )
}
