/**
 * Server-only transport for website enquiries. The two API route handlers
 * are its only production callers. Do not import from client components.
 */
type Lead = {
  id: string
  kind: 'contact' | 'order'
  text: string
}

type Channel = 'telegram' | 'email'
type Outcome = 'accepted' | 'not_configured' | 'too_long' | 'http_error'
  | 'unconfirmed' | 'transport_error'
type Attempt = { channel: Channel; outcome: Outcome; status?: number }

const TIMEOUT_MS = 4_000
const SEND_TAG = {
  contact: 'Обратная связь',
  order: 'Запрос на заказ',
} as const

function emailAddress(value?: string) {
  return typeof value === 'string' && /^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(value)
}

async function attempt(
  channel: Channel,
  url: string,
  body: object,
  headers: Record<string, string>,
  confirms: (body: unknown) => boolean,
): Promise<Attempt> {
  try {
    const response = await fetch(url, {
      method: 'POST',
      redirect: 'error',
      headers: { 'content-type': 'application/json', ...headers },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    })
    if (!response.ok) return { channel, outcome: 'http_error', status: response.status }

    const result: unknown = await response.json().catch(() => null)
    return {
      channel,
      status: response.status,
      outcome: confirms(result) ? 'accepted' : 'unconfirmed',
    }
  } catch {
    // Network errors may include a URL containing credentials. Do not log them.
    return { channel, outcome: 'transport_error' }
  }
}

async function telegram(text: string): Promise<Attempt> {
  const token = process.env.TELEGRAM_BOT_TOKEN?.trim()
  const chatId = process.env.TELEGRAM_CHAT_ID?.trim()
  if (!token || !chatId) return { channel: 'telegram', outcome: 'not_configured' }
  if ([...text].length > 4096) return { channel: 'telegram', outcome: 'too_long' }

  return attempt('telegram', `https://api.telegram.org/bot${encodeURIComponent(token).replace(/%3A/gi, ':')}/sendMessage`, {
    chat_id: chatId,
    text,
    link_preview_options: { is_disabled: true },
  }, {}, (value) => {
    const result = value as { ok?: boolean; result?: { message_id?: number } } | null
    return result?.ok === true && Number.isInteger(result.result?.message_id)
  })
}

async function email(lead: Lead, text: string): Promise<Attempt> {
  const key = process.env.OPT_LEAD_BREVO_API_KEY?.trim()
  const from = process.env.OPT_LEAD_FROM_EMAIL?.trim()
  const to = process.env.OPT_LEAD_TO_EMAIL?.trim()
  if (!key || !emailAddress(from) || !emailAddress(to)) return { channel: 'email', outcome: 'not_configured' }

  return attempt('email', 'https://api.brevo.com/v3/smtp/email', {
    sender: { email: from, name: 'Керамогранит Опт' },
    to: [{ email: to }],
    subject: `[Опт ${lead.id}] ${SEND_TAG[lead.kind]}`,
    textContent: text,
  }, { 'api-key': key }, (value) => {
    const result = value as { messageId?: unknown } | null
    return typeof result?.messageId === 'string' && result.messageId.trim().length > 0
  })
}

/** Accepted means acknowledged by a provider, not proof someone read it. */
export async function deliverLead(lead: Lead): Promise<boolean> {
  const text = `Номер заявки: ${lead.id}\n\n${lead.text}`
  const telegramAttempt = await telegram(text)
  const attempts = [telegramAttempt]
  if (telegramAttempt.outcome !== 'accepted') attempts.push(await email(lead, text))

  // A timeout can be ambiguous. A second channel carries the same identifier
  // so the owner can recognise the same request; never retry the first channel.
  const accepted = attempts.some(({ outcome }) => outcome === 'accepted')
  const event = { event: 'lead_delivery', requestId: lead.id, kind: lead.kind, attempts }
  if (accepted) console.info(event)
  else console.warn(event)
  return accepted
}
