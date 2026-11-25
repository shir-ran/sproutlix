import 'server-only'

export function getWhatsAppSupportHref(): string | undefined {
  const number = process.env.WHATSAPP_SUPPORT_NUMBER?.trim()
  if (number && /^[1-9]\d{1,14}$/.test(number)) return `https://wa.me/${number}`
}
